<template>
  <div class="w-full bg-card border border-border rounded-lg p-4">
    <h3 class="text-sm font-semibold text-foreground mb-3">Execution Log</h3>
    
    <div v-if="workflowStore.execution.logs.length === 0" class="text-center text-muted-foreground py-6">
      <p class="text-sm">No execution logs yet</p>
      <p class="text-xs">Run the workflow to see execution logs</p>
    </div>

    <div v-else class="space-y-2 max-h-96 overflow-y-auto">
      <div
        v-for="(log, index) in workflowStore.execution.logs"
        :key="index"
        :class="cn(
          'p-3 rounded-md border text-sm',
          log.status === 'running' && 'bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-700',
          log.status === 'success' && 'bg-green-50 border-green-200 dark:bg-green-900/30 dark:border-green-700',
          log.status === 'error' && 'bg-red-50 border-red-200 dark:bg-red-900/30 dark:border-red-700',
          log.status === 'skipped' && 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
        )"
      >
        <div class="flex items-center gap-2 mb-1">
          <span
            :class="cn(
              'px-2 py-0.5 rounded text-xs font-medium',
              log.status === 'running' && 'bg-blue-500 text-white',
              log.status === 'success' && 'bg-green-500 text-white',
              log.status === 'error' && 'bg-red-500 text-white',
              log.status === 'skipped' && 'bg-gray-500 text-white'
            )"
          >
            {{ log.status.toUpperCase() }}
          </span>
          <span class="text-xs text-muted-foreground">
            {{ formatTime(log.timestamp) }}
          </span>
        </div>
        <p class="text-xs text-foreground">{{ log.message }}</p>
        <p v-if="log.data" class="text-xs text-muted-foreground mt-1 font-mono">
          {{ JSON.stringify(log.data, null, 2) }}
        </p>
      </div>
    </div>

    <div v-if="workflowStore.execution.logs.length > 0" class="mt-4 pt-4 border-t border-border">
      <button
        @click="workflowStore.resetExecution()"
        class="w-full px-4 py-2 text-sm border border-border rounded-md hover:bg-muted"
      >
        Clear Logs
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useWorkflowStore } from '@/stores/workflow'
import { cn } from '@/lib/utils'

const workflowStore = useWorkflowStore()

const formatTime = (timestamp: number) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString()
}
</script>
