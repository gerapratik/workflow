<template>
  <div
    :class="cn(
      'relative rounded-lg border-2 bg-card shadow-lg transition-all group',
      'min-w-[180px] w-[180px] px-4 py-3',
      selected && 'ring-2 ring-primary ring-offset-2',
      data.status === 'running' && 'animate-pulse',
      data.status === 'error' && 'border-red-500'
    )"
    :style="{ width: '180px', minHeight: '80px' }"
  >
    <Handle type="target" :position="Position.Top" class="!bg-primary" />
    
    <div class="flex items-center gap-3">
      <div :class="cn('rounded-md p-2 text-white', colorClass)">
        <component :is="Icon" class="h-4 w-4" />
      </div>

      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2">
          <p class="text-sm font-medium text-foreground truncate">
            {{ data.label }}
          </p>
          <component
            v-if="StatusIcon"
            :is="StatusIcon"
            :class="cn(
              'h-3.5 w-3.5 flex-shrink-0',
              data.status === 'running' && 'animate-spin text-blue-500',
              data.status === 'success' && 'text-green-500',
              data.status === 'error' && 'text-red-500',
              data.status === 'pending' && 'text-yellow-500',
              data.status === 'skipped' && 'text-muted-foreground'
            )"
          />
        </div>
        <p class="text-xs text-muted-foreground capitalize">
          {{ data.subtype }}
        </p>
      </div>
    </div>

    <div v-if="data.error" class="mt-2 text-xs text-red-500 truncate">
      {{ data.error }}
    </div>

    <Handle type="source" :position="Position.Bottom" class="!bg-primary" />

    <button
      :class="cn(
        'absolute -top-2 -right-2 h-6 w-6 rounded-full bg-red-500 text-white',
        'opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600',
        'flex items-center justify-center'
      )"
      @click="handleDelete"
      title="Delete node (Delete/Backspace)"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle, Position } from '@vue-flow/core'
import { Zap, Globe, Mail, MessageSquare, GitBranch, Code2, CheckCircle2, XCircle, Loader2, Clock, X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { useWorkflowStore } from '@/stores/workflow'
import type { WorkflowNode } from '@/types/workflow'

const props = defineProps<{
  id: string
  data: WorkflowNode['data']
  selected?: boolean
}>()

const workflowStore = useWorkflowStore()

const ICON_MAP = {
  manual: Zap,
  webhook: Globe,
  http: Globe,
  email: Mail,
  sms: MessageSquare,
  condition: GitBranch,
  transform: Code2,
}

const STATUS_ICONS = {
  idle: null,
  pending: Clock,
  running: Loader2,
  success: CheckCircle2,
  error: XCircle,
  skipped: XCircle,
}

const Icon = computed(() => ICON_MAP[props.data.subtype as keyof typeof ICON_MAP] || Zap)
const StatusIcon = computed(() => props.data.status ? STATUS_ICONS[props.data.status] : null)

const colorClass = computed(() => {
  const label = props.data.label.toLowerCase()
  if (label.includes('trigger')) return 'bg-purple-500'
  if (label.includes('condition') || label.includes('transform')) return 'bg-orange-500'
  return 'bg-blue-500'
})

const handleDelete = (e: MouseEvent) => {
  e.stopPropagation()
  workflowStore.saveToHistory()
  workflowStore.deleteNode(props.id)
}
</script>
