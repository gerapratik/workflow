<template>
  <div ref="canvasRef" class="h-full w-full canvas-bg" @drop="onDrop" @dragover="onDragOver">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      @nodes-change="onNodesChange"
      @edges-change="onEdgesChange"
      @connect="onConnect"
      @node-click="onNodeClick"
      @pane-click="onPaneClick"
      :node-types="nodeTypes"
      :default-edge-options="defaultEdgeOptions"
      :snap-to-grid="true"
      :snap-grid="[15, 15]"
      :fit-view-on-init="false"
      :default-zoom="1"
      :min-zoom="0.1"
      :max-zoom="4"
    >
      <Background :gap="15" />
      <Controls />
      <MiniMap />
    </VueFlow>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { VueFlow, useVueFlow, type Connection, type NodeChange, type EdgeChange } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import { MiniMap } from '@vue-flow/minimap'
import { useWorkflowStore } from '@/stores/workflow'
import type { WorkflowNode, WorkflowEdge } from '@/types/workflow'
import CustomNode from './CustomNode.vue'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'
import '@vue-flow/minimap/dist/style.css'
import { ExecutionService } from '@/services/executionService'

const props = defineProps<{
  onNodeSelect: (nodeId: string | null) => void
}>()

const emit = defineEmits<{
  'node-select': [nodeId: string | null]
  drop: [event: DragEvent]
  dragover: [event: DragEvent]
}>()

const workflowStore = useWorkflowStore()
const canvasRef = ref<HTMLElement | null>(null)
const executionServiceRef = ref<ExecutionService | null>(null)

const nodeTypes = {
  custom: CustomNode,
}

const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: true,
  deletable: true,
}

const nodes = computed({
  get: () => workflowStore.nodes,
  set: (value) => {}
})

const edges = computed({
  get: () => workflowStore.edges,
  set: (value) => {}
})

const onNodesChange = (changes: NodeChange[]) => {
  changes.forEach((change) => {
    if (change.type === 'position' && change.position && !change.dragging) {
      workflowStore.updateNode(change.id, { position: change.position } as any)
    } else if (change.type === 'remove') {
      workflowStore.saveToHistory()
      workflowStore.deleteNode(change.id)
    }
  })
}

const onEdgesChange = (changes: EdgeChange[]) => {
  changes.forEach((change) => {
    if (change.type === 'remove') {
      workflowStore.saveToHistory()
      workflowStore.deleteEdge(change.id)
    }
  })
}

const onConnect = (connection: Connection) => {
  if (!connection.source || !connection.target) return

  const sourceNode = workflowStore.nodes.find((n) => n.id === connection.source)
  const isConditionNode = sourceNode?.data.subtype === 'condition'

  let newEdge: WorkflowEdge = {
    id: `e${connection.source}-${connection.target}`,
    source: connection.source,
    target: connection.target,
    type: 'smoothstep',
    animated: true,
  }

  if (isConditionNode) {
    const label = prompt('Is this the TRUE or FALSE branch?', 'true')
    if (label) {
      newEdge.label = label.toUpperCase()
      newEdge.data = {
        condition: label.toLowerCase() === 'true',
      }
    }
  }

  workflowStore.saveToHistory()
  workflowStore.addEdge(newEdge)
}

const onNodeClick = (event: { node: WorkflowNode }) => {
  workflowStore.setSelectedNode(event.node.id)
  emit('node-select', event.node.id)
}

const onPaneClick = () => {
  workflowStore.setSelectedNode(null)
  emit('node-select', null)
}

const onDrop = (event: DragEvent) => {
  emit('drop', event)
}

const onDragOver = (event: DragEvent) => {
  emit('dragover', event)
}

watch(() => workflowStore.execution.isRunning, (isRunning) => {
  if (isRunning && !executionServiceRef.value) {
    const service = new ExecutionService(
      workflowStore.nodes,
      workflowStore.edges,
      (log) => workflowStore.updateExecutionLog(log),
      () => workflowStore.execution.isPaused,
      () => !workflowStore.execution.isRunning
    )
    executionServiceRef.value = service

    service.execute()
      .then(() => {
        workflowStore.stopExecution()
        executionServiceRef.value = null
      })
      .catch((error) => {
        console.error('Execution error:', error)
        workflowStore.stopExecution()
        executionServiceRef.value = null
      })
  }

  if (!isRunning && executionServiceRef.value) {
    executionServiceRef.value = null
  }
})
</script>

<style scoped>
.canvas-bg {
  background-color: hsl(var(--background));
}
</style>

<style>
.dark .vue-flow__minimap {
  background-color: #18181b !important;
  border: 1px solid #3f3f46 !important;
}

.dark .vue-flow__minimap-mask {
  fill: #27272a !important;
  fill-opacity: 0.8 !important;
}

.dark .vue-flow__minimap-node {
  fill: #8b5cf6 !important;
  stroke: #a78bfa !important;
  stroke-width: 1px !important;
}

.dark .vue-flow__controls {
  background-color: #18181b !important;
  border: 1px solid #3f3f46 !important;
}

.dark .vue-flow__controls-button {
  background-color: #27272a !important;
  border-bottom: 1px solid #3f3f46 !important;
  color: #e4e4e7 !important;
}

.dark .vue-flow__controls-button:hover {
  background-color: #3f3f46 !important;
}

.dark .vue-flow__controls-button svg {
  fill: #e4e4e7 !important;
}
</style>
