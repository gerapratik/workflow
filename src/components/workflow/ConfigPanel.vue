<template>
  <div class="w-full bg-card border border-border rounded-lg flex flex-col max-h-full">
    <div v-if="!node" class="p-6 text-center text-muted-foreground">
      <p class="text-sm">Select a node to configure</p>
    </div>

    <template v-else>
      <div class="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h3 class="text-sm font-semibold text-foreground">{{ node.data.label }}</h3>
          <p class="text-xs text-muted-foreground capitalize">{{ node.data.subtype }} Configuration</p>
        </div>
        <button @click="$emit('close')" class="p-2 hover:bg-muted rounded">
          <X class="h-4 w-4" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-4">
        <div class="space-y-4">
          <div v-for="field in schema?.fields" :key="field.name" class="space-y-2">
            <label :for="field.name" class="text-sm font-medium">
              {{ field.label }}
              <span v-if="field.required" class="text-red-500 ml-1">*</span>
            </label>

            <select
              v-if="field.type === 'select'"
              :id="field.name"
              v-model="formData[field.name]"
              @change="validateField(field.name)"
              :class="[
                'w-full px-3 py-2 border rounded-md bg-background',
                errors[field.name] ? 'border-red-500' : 'border-border'
              ]"
            >
              <option value="">Select {{ field.label.toLowerCase() }}</option>
              <option v-for="option in field.options" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>

            <textarea
              v-else-if="field.type === 'textarea'"
              :id="field.name"
              v-model="formData[field.name]"
              @input="validateField(field.name)"
              :placeholder="field.placeholder"
              :class="[
                'w-full px-3 py-2 border rounded-md bg-background font-mono text-xs',
                errors[field.name] ? 'border-red-500' : 'border-border'
              ]"
              rows="4"
            />

            <input
              v-else
              :id="field.name"
              :type="field.type"
              v-model="formData[field.name]"
              @input="validateField(field.name)"
              :placeholder="field.placeholder"
              :class="[
                'w-full px-3 py-2 border rounded-md bg-background',
                errors[field.name] ? 'border-red-500' : 'border-border'
              ]"
            />

            <p v-if="errors[field.name]" class="text-xs text-red-500 mt-1">
              {{ errors[field.name] }}
            </p>
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-border">
          <button
            type="submit"
            :disabled="!isFormValid"
            :class="[
              'w-full px-4 py-2 rounded-md transition-colors',
              isFormValid
                ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-50'
            ]"
          >
            Save Configuration
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { X } from 'lucide-vue-next'
import { useWorkflowStore } from '@/stores/workflow'
import { NODE_SCHEMAS, type WorkflowNode } from '@/types/workflow'

const props = defineProps<{
  node: WorkflowNode | null
}>()

defineEmits<{
  close: []
}>()

const workflowStore = useWorkflowStore()
const formData = ref<Record<string, any>>({})
const errors = ref<Record<string, string>>({})

const schema = computed(() => {
  if (!props.node) return null
  return NODE_SCHEMAS[props.node.data.subtype]
})

const isFormValid = computed(() => {
  if (!schema.value) return false
  
  if (Object.values(errors.value).some(err => err)) {
    return false
  }
  
  const requiredFields = schema.value.fields.filter(f => f.required)
  return requiredFields.every(field => {
    const value = formData.value[field.name]
    return value !== undefined && value !== null && value !== ''
  })
})

const validateField = (fieldName: string) => {
  const field = schema.value?.fields.find(f => f.name === fieldName)
  if (!field) return

  const value = formData.value[fieldName]

  if (field.required && (!value || value === '')) {
    errors.value[fieldName] = `${field.label} is required`
    return
  }

  if (field.type === 'url' && value) {
    try {
      new URL(value)
      delete errors.value[fieldName]
    } catch {
      errors.value[fieldName] = 'Please enter a valid URL (e.g., https://example.com)'
      return
    }
  }

  if (field.type === 'email' && value) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(value)) {
      errors.value[fieldName] = 'Please enter a valid email address'
      return
    }
  }

  if (field.type === 'number' && value !== '') {
    const num = Number(value)
    if (isNaN(num)) {
      errors.value[fieldName] = 'Please enter a valid number'
      return
    }
  }

  delete errors.value[fieldName]
}

watch(() => props.node, (newNode) => {
  if (newNode) {
    formData.value = { ...newNode.data.config }
    errors.value = {}
  } else {
    formData.value = {}
    errors.value = {}
  }
}, { immediate: true })

const handleSubmit = () => {
  if (!props.node || !isFormValid.value) return
  
  workflowStore.saveToHistory()
  workflowStore.updateNodeConfig(props.node.id, formData.value)
  alert('Configuration saved')
}
</script>
