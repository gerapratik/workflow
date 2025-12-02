<template>
  <div class="flex items-center gap-2 p-2 bg-card border-b border-border">
    <button
      @click="workflowStore.undo()"
      :disabled="!workflowStore.canUndo"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Undo (Ctrl+Z)"
    >
      <Undo2 class="h-4 w-4" />
    </button>
    <button
      @click="workflowStore.redo()"
      :disabled="!workflowStore.canRedo"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Redo (Ctrl+Shift+Z)"
    >
      <Redo2 class="h-4 w-4" />
    </button>

    <div class="h-8 w-px bg-border mx-1" />

    <button
      @click="handleSave"
      :disabled="!hasNodes"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Save"
    >
      <Save class="h-4 w-4" />
    </button>

    <button
      @click="handleLoad"
      class="p-2 hover:bg-muted rounded"
      title="Load"
    >
      <FolderOpen class="h-4 w-4" />
    </button>

    <button
      @click="handleDownload"
      :disabled="!hasNodes"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Download JSON"
    >
      <Download class="h-4 w-4" />
    </button>

    <button
      @click="handleUpload"
      class="p-2 hover:bg-muted rounded"
      title="Upload JSON"
    >
      <Upload class="h-4 w-4" />
    </button>

    <button
      @click="handleClear"
      :disabled="!hasNodes"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Clear"
    >
      <Trash2 class="h-4 w-4" />
    </button>

    <div class="h-8 w-px bg-border mx-1" />

    <button
      @click="handleRun"
      :disabled="!hasNodes || workflowStore.execution.isRunning"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Run"
    >
      <Play class="h-4 w-4" />
    </button>

    <button
      @click="workflowStore.pauseExecution()"
      :disabled="!workflowStore.execution.isRunning"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Pause"
    >
      <Pause class="h-4 w-4" />
    </button>

    <button
      @click="workflowStore.stopExecution()"
      :disabled="!workflowStore.execution.isRunning"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Stop"
    >
      <Square class="h-4 w-4" />
    </button>

    <button
      @click="workflowStore.resetExecution()"
      :disabled="workflowStore.execution.isRunning"
      class="p-2 hover:bg-muted rounded disabled:opacity-50"
      title="Reset"
    >
      <SkipForward class="h-4 w-4" />
    </button>

    <div class="h-8 w-px bg-border mx-1" />

    <button
      @click="toggleDarkMode()"
      class="p-2 hover:bg-muted rounded"
      :title="isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
    >
      <Moon v-if="!isDark" class="h-4 w-4" />
      <Sun v-else class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Undo2, Redo2, Save, FolderOpen, Download, Upload, Play, Pause, Square, SkipForward, Trash2, Moon, Sun } from 'lucide-vue-next'
import { useWorkflowStore } from '@/stores/workflow'
import { useDarkMode } from '@/composables/useDarkMode'

const workflowStore = useWorkflowStore()
const { isDark, toggleDarkMode } = useDarkMode()

const hasNodes = computed(() => workflowStore.nodes.length > 0)
const fileInputRef = ref<HTMLInputElement | null>(null)

const handleSave = () => {
  if (!hasNodes.value) {
    alert('Nothing to save')
    return
  }
  const name = prompt('Workflow name:', 'My Workflow')
  if (name) {
    workflowStore.saveWorkflow(name)
    alert(`Workflow "${name}" saved`)
  }
}

const handleLoad = () => {
  const workflows = JSON.parse(localStorage.getItem('workflows') || '[]')
  
  if (workflows.length === 0) {
    alert('No saved workflows found')
    return
  }

  const workflowNames = workflows.map((w: any, i: number) => `${i + 1}. ${w.name}`).join('\n')
  const selection = prompt(`Select workflow to load:\n\n${workflowNames}\n\nEnter number:`)
  
  if (selection) {
    const index = parseInt(selection) - 1
    if (index >= 0 && index < workflows.length) {
      workflowStore.loadWorkflow(workflows[index])
      alert(`Workflow "${workflows[index].name}" loaded`)
    } else {
      alert('Invalid selection')
    }
  }
}

const handleDownload = () => {
  if (!hasNodes.value) return

  const workflow = {
    name: prompt('Workflow name:', 'My Workflow') || 'workflow',
    nodes: workflowStore.nodes,
    edges: workflowStore.edges,
    timestamp: Date.now(),
  }

  const dataStr = JSON.stringify(workflow, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${workflow.name.replace(/\s+/g, '-').toLowerCase()}.json`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const handleUpload = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const workflow = JSON.parse(event.target?.result as string)
        workflowStore.loadWorkflow(workflow)
        alert(`Workflow "${workflow.name || 'Untitled'}" loaded`)
      } catch (error) {
        alert('Invalid workflow file')
      }
    }
    reader.readAsText(file)
  }
  input.click()
}

const handleClear = () => {
  if (confirm('Are you sure you want to clear the workflow?')) {
    workflowStore.clearWorkflow()
  }
}

const handleRun = () => {
  if (workflowStore.nodes.length === 0) {
    alert('Add nodes to the workflow first')
    return
  }
  workflowStore.startExecution()
}
</script>
