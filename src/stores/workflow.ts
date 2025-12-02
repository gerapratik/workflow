import { defineStore } from 'pinia'
import type { WorkflowNode, WorkflowEdge, WorkflowState, ExecutionLog } from '@/types/workflow'

const initialState: WorkflowState = {
  nodes: [],
  edges: [],
  selectedNodeId: null,
  history: {
    past: [],
    future: [],
  },
  execution: {
    isRunning: false,
    isPaused: false,
    currentNodeId: null,
    logs: [],
  },
}

export const useWorkflowStore = defineStore('workflow', {
  state: (): WorkflowState => ({
    ...JSON.parse(JSON.stringify(initialState)),
  }),

  actions: {
    addNode(node: WorkflowNode) {
      this.nodes.push(node)
    },

    updateNode(nodeId: string, updates: Partial<WorkflowNode>) {
      const node = this.nodes.find((n) => n.id === nodeId)
      if (node) {
        Object.assign(node, updates)
      }
    },

    deleteNode(nodeId: string) {
      this.nodes = this.nodes.filter((n) => n.id !== nodeId)
      this.edges = this.edges.filter((e) => e.source !== nodeId && e.target !== nodeId)
      if (this.selectedNodeId === nodeId) {
        this.selectedNodeId = null
      }
    },

    addEdge(edge: WorkflowEdge) {
      this.edges.push(edge)
    },

    updateEdge(edgeId: string, updates: Partial<WorkflowEdge>) {
      const edge = this.edges.find((e) => e.id === edgeId)
      if (edge) {
        Object.assign(edge, updates)
      }
    },

    deleteEdge(edgeId: string) {
      this.edges = this.edges.filter((e) => e.id !== edgeId)
    },

    setSelectedNode(nodeId: string | null) {
      this.selectedNodeId = nodeId
    },

    updateNodeConfig(nodeId: string, config: any) {
      const node = this.nodes.find((n) => n.id === nodeId)
      if (node) {
        node.data.config = { ...node.data.config, ...config }
      }
    },

    saveToHistory() {
      this.history.past.push({
        nodes: JSON.parse(JSON.stringify(this.nodes)),
        edges: JSON.parse(JSON.stringify(this.edges)),
      })
      this.history.future = []
      if (this.history.past.length > 50) {
        this.history.past.shift()
      }
    },

    undo() {
      if (this.history.past.length === 0) return

      const previous = this.history.past.pop()!
      this.history.future.push({
        nodes: JSON.parse(JSON.stringify(this.nodes)),
        edges: JSON.parse(JSON.stringify(this.edges)),
      })

      this.nodes = previous.nodes
      this.edges = previous.edges
    },

    redo() {
      if (this.history.future.length === 0) return

      const next = this.history.future.pop()!
      this.history.past.push({
        nodes: JSON.parse(JSON.stringify(this.nodes)),
        edges: JSON.parse(JSON.stringify(this.edges)),
      })

      this.nodes = next.nodes
      this.edges = next.edges
    },

    clearHistory() {
      this.history.past = []
      this.history.future = []
    },

    startExecution() {
      this.execution.isRunning = true
      this.execution.isPaused = false
      this.execution.logs = []
      this.nodes.forEach((node) => {
        node.data.status = 'pending'
        node.data.error = undefined
      })
    },

    pauseExecution() {
      this.execution.isPaused = !this.execution.isPaused
    },

    stopExecution() {
      this.execution.isRunning = false
      this.execution.isPaused = false
      this.execution.currentNodeId = null
      this.nodes.forEach((node) => {
        if (node.data.status === 'running' || node.data.status === 'pending') {
          node.data.status = 'idle'
        }
      })
    },

    updateExecutionLog(log: ExecutionLog) {
      this.execution.logs.push(log)
      this.execution.currentNodeId = log.nodeId

      const node = this.nodes.find((n) => n.id === log.nodeId)
      if (node) {
        node.data.status = log.status
        if (log.message) {
          node.data.error = log.message
        }
      }
    },

    resetExecution() {
      this.execution = {
        isRunning: false,
        isPaused: false,
        currentNodeId: null,
        logs: [],
      }
      this.nodes.forEach((node) => {
        node.data.status = 'idle'
        node.data.error = undefined
      })
    },

    saveWorkflow(name: string) {
      const workflow = {
        name,
        nodes: this.nodes,
        edges: this.edges,
        timestamp: Date.now(),
      }

      const workflows = JSON.parse(localStorage.getItem('workflows') || '[]')
      const existingIndex = workflows.findIndex((w: any) => w.name === name)

      if (existingIndex >= 0) {
        workflows[existingIndex] = workflow
      } else {
        workflows.push(workflow)
      }

      localStorage.setItem('workflows', JSON.stringify(workflows))
      localStorage.setItem('currentWorkflow', JSON.stringify(workflow))
    },

    loadWorkflow(workflow: any) {
      this.nodes = workflow.nodes || []
      this.edges = workflow.edges || []
      this.selectedNodeId = null
      this.history.past = []
      this.history.future = []
      this.execution = { ...initialState.execution }
    },

    clearWorkflow() {
      Object.assign(this, JSON.parse(JSON.stringify(initialState)))
    },
  },

  getters: {
    canUndo: (state) => state.history.past.length > 0,
    canRedo: (state) => state.history.future.length > 0,
    selectedNode: (state) => state.nodes.find((n) => n.id === state.selectedNodeId) || null,
  },
})
