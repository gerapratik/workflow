<template>
  <div class="h-screen w-screen flex flex-col overflow-hidden bg-background">
    <div class="border-b border-border bg-card">
      <div class="px-6 py-3 flex items-center justify-between">
        <div>
          <h1 class="text-xl font-bold text-foreground">Workflow Builder</h1>
          <p class="text-sm text-muted-foreground">Visual automation platform</p>
        </div>
      </div>
      <Toolbar />
    </div>

    <div class="flex-1 flex overflow-hidden">
      <div class="w-64 border-r border-border bg-background p-4 overflow-y-auto">
        <NodePalette @drag-start="onDragStart" />
      </div>

      <div class="flex-1 relative">
        <WorkflowCanvas
          @node-select="setSelectedNodeId"
          @drop="onDrop"
          @dragover="onDragOver"
        />
      </div>

      <div v-if="selectedNode || workflowStore.execution.logs.length > 0" class="w-80 border-l border-border bg-background p-4 overflow-y-auto flex flex-col gap-4">
        <ConfigPanel v-if="selectedNode" :node="selectedNode" @close="setSelectedNodeId(null)" />
        <RunPreview v-if="workflowStore.execution.logs.length > 0" />
      </div>
    </div>

    <div class="border-t border-border bg-card">
      <div class="px-6 py-2 text-center">
        <p class="text-sm text-muted-foreground">
          Created with ❤️ by Pratik
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useWorkflowStore } from '@/stores/workflow'
import type { WorkflowNode } from '@/types/workflow'
import WorkflowCanvas from '@/components/workflow/WorkflowCanvas.vue'
import NodePalette from '@/components/workflow/NodePalette.vue'
import ConfigPanel from '@/components/workflow/ConfigPanel.vue'
import Toolbar from '@/components/workflow/Toolbar.vue'
import RunPreview from '@/components/workflow/RunPreview.vue'

const workflowStore = useWorkflowStore()
const selectedNodeId = ref<string | null>(null)
const draggedNodeType = ref<any>(null)

const selectedNode = computed(() => 
  workflowStore.nodes.find((n) => n.id === selectedNodeId.value) || null
)

const onDragStart = (nodeType: any) => {
  draggedNodeType.value = nodeType
}

const onDrop = (event: DragEvent) => {
  event.preventDefault()

  const target = event.currentTarget as HTMLElement
  const reactFlowBounds = target.getBoundingClientRect()
  const nodeType = draggedNodeType.value

  if (!nodeType) return

  const position = {
    x: event.clientX - reactFlowBounds.left - 100,
    y: event.clientY - reactFlowBounds.top - 50,
  }

  const newNode: WorkflowNode = {
    id: `node-${Date.now()}`,
    type: 'custom',
    position,
    data: {
      label: nodeType.label,
      subtype: nodeType.subtype,
      config: {},
      status: 'idle',
    },
  }

  workflowStore.saveToHistory()
  workflowStore.addNode(newNode)
}

const onDragOver = (event: DragEvent) => {
  event.preventDefault()
}

const setSelectedNodeId = (id: string | null) => {
  selectedNodeId.value = id
  workflowStore.setSelectedNode(id)
}

const handleKeyDown = (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'z') {
    event.preventDefault()
    if (event.shiftKey) {
      workflowStore.redo()
    } else {
      workflowStore.undo()
    }
  }

  if ((event.key === 'Delete' || event.key === 'Backspace') && selectedNodeId.value) {
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return
    }
    event.preventDefault()
    workflowStore.saveToHistory()
    workflowStore.deleteNode(selectedNodeId.value)
    setSelectedNodeId(null)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>
