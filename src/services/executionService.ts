import type { WorkflowNode, WorkflowEdge, ExecutionLog } from '@/types/workflow'

export class ExecutionService {
  private nodes: WorkflowNode[]
  private edges: WorkflowEdge[]
  private onLog: (log: ExecutionLog) => void
  private shouldPause: () => boolean
  private shouldStop: () => boolean
  private visitedNodes: Set<string>

  constructor(
    nodes: WorkflowNode[],
    edges: WorkflowEdge[],
    onLog: (log: ExecutionLog) => void,
    shouldPause: () => boolean,
    shouldStop: () => boolean
  ) {
    this.nodes = nodes
    this.edges = edges
    this.onLog = onLog
    this.shouldPause = shouldPause
    this.shouldStop = shouldStop
    this.visitedNodes = new Set()
  }

  async execute() {
    const triggerNodes = this.nodes.filter(
      (node) => !this.edges.some((edge) => edge.target === node.id)
    )

    if (triggerNodes.length === 0) {
      console.warn('No trigger node found')
      return
    }

    this.visitedNodes.clear()

    for (const trigger of triggerNodes) {
      await this.executeNode(trigger, {}, new Set())
    }
  }

  async executeNode(node: WorkflowNode, context: any, executionPath: Set<string>): Promise<any> {
    if (this.shouldStop()) return

    if (executionPath.has(node.id)) {
      this.onLog({
        nodeId: node.id,
        timestamp: Date.now(),
        status: 'error',
        message: `Circular dependency detected at ${node.data.label}`,
      })
      throw new Error(`Circular dependency detected at node ${node.id}`)
    }

    executionPath.add(node.id)

    while (this.shouldPause()) {
      await new Promise((resolve) => setTimeout(resolve, 100))
      if (this.shouldStop()) return
    }

    this.onLog({
      nodeId: node.id,
      timestamp: Date.now(),
      status: 'running',
      message: `Executing ${node.data.label}`,
    })

    await new Promise((resolve) => setTimeout(resolve, 800))

    try {
      let result: any = {}

      switch (node.data.subtype) {
        case 'manual':
          result = { triggered: true }
          break

        case 'webhook':
          result = { data: { received: true, url: node.data.config.url } }
          break

        case 'http':
          result = {
            status: 200,
            data: { message: 'Mock response', url: node.data.config.url },
          }
          break

        case 'email':
          result = {
            sent: true,
            to: node.data.config.to,
            subject: node.data.config.subject,
          }
          break

        case 'sms':
          result = {
            sent: true,
            to: node.data.config.to,
            message: node.data.config.message,
          }
          break

        case 'condition':
          const field = context[node.data.config.field]
          const operator = node.data.config.operator
          const value = node.data.config.value

          let conditionResult = false

          switch (operator) {
            case '==':
              conditionResult = field == value
              break
            case '!=':
              conditionResult = field != value
              break
            case '>':
              conditionResult = field > value
              break
            case '<':
              conditionResult = field < value
              break
            case 'contains':
              conditionResult = String(field).includes(value)
              break
          }

          result = { condition: conditionResult, field, value }
          break

        case 'transform':
          result = {
            transformed: true,
            operation: node.data.config.operation,
            data: context,
          }
          break

        default:
          result = { executed: true }
      }

      this.onLog({
        nodeId: node.id,
        timestamp: Date.now(),
        status: 'success',
        message: `Completed ${node.data.label}`,
        data: result,
      })

      const nextEdges = this.edges.filter((edge) => edge.source === node.id)

      if (nextEdges.length === 0) {
        return result
      }

      if (node.data.subtype === 'condition') {
        const conditionResult = result.condition

        for (const edge of nextEdges) {
          const edgeCondition = edge.data?.condition

          if (edgeCondition !== undefined) {
            if (edgeCondition === conditionResult) {
              const nextNode = this.nodes.find((n) => n.id === edge.target)
              if (nextNode) {
                await this.executeNode(nextNode, { ...context, ...result }, new Set(executionPath))
              }
            } else {
              const nextNode = this.nodes.find((n) => n.id === edge.target)
              if (nextNode) {
                this.onLog({
                  nodeId: nextNode.id,
                  timestamp: Date.now(),
                  status: 'skipped',
                  message: `Skipped (condition: ${edgeCondition}, result: ${conditionResult})`,
                })
              }
            }
          } else {
            const nextNode = this.nodes.find((n) => n.id === edge.target)
            if (nextNode) {
              await this.executeNode(nextNode, { ...context, ...result }, new Set(executionPath))
            }
          }
        }
      } else {
        for (const edge of nextEdges) {
          const nextNode = this.nodes.find((n) => n.id === edge.target)
          if (nextNode) {
            await this.executeNode(nextNode, { ...context, ...result }, new Set(executionPath))
          }
        }
      }

      return result
    } catch (error: any) {
      this.onLog({
        nodeId: node.id,
        timestamp: Date.now(),
        status: 'error',
        message: error.message || 'Execution failed',
      })
      throw error
    }
  }
}
