<template>
  <div class="w-full p-4 bg-card border border-border rounded-lg">
    <div class="mb-4">
      <h3 class="text-sm font-semibold text-foreground mb-1">Node Palette</h3>
      <p class="text-xs text-muted-foreground">Drag nodes to canvas</p>
    </div>

    <div class="space-y-2">
      <div
        v-for="nodeType in NODE_TYPES"
        :key="`${nodeType.type}-${nodeType.subtype}`"
        draggable="true"
        @dragstart="onDragStart($event, nodeType)"
        :class="cn(
          'flex items-start gap-3 p-3 rounded-lg border border-border',
          'bg-background hover:bg-muted cursor-grab active:cursor-grabbing',
          'transition-colors'
        )"
      >
        <div :class="cn('p-1.5 rounded-md', TYPE_COLORS[nodeType.type])">
          <component :is="nodeType.icon" class="h-4 w-4" />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium text-foreground">{{ nodeType.label }}</p>
          <p class="text-xs text-muted-foreground">{{ nodeType.description }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Zap, Globe, Mail, MessageSquare, GitBranch, Code2 } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

interface NodeType {
  type: 'trigger' | 'action' | 'logic'
  subtype: string
  label: string
  icon: any
  description: string
}

const NODE_TYPES: NodeType[] = [
  {
    type: 'trigger',
    subtype: 'manual',
    label: 'Manual Trigger',
    icon: Zap,
    description: 'Start workflow manually',
  },
  {
    type: 'trigger',
    subtype: 'webhook',
    label: 'Webhook',
    icon: Globe,
    description: 'Trigger via HTTP webhook',
  },
  {
    type: 'action',
    subtype: 'http',
    label: 'HTTP Request',
    icon: Globe,
    description: 'Make API calls',
  },
  {
    type: 'action',
    subtype: 'email',
    label: 'Send Email',
    icon: Mail,
    description: 'Send email notifications',
  },
  {
    type: 'action',
    subtype: 'sms',
    label: 'Send SMS',
    icon: MessageSquare,
    description: 'Send SMS messages',
  },
  {
    type: 'logic',
    subtype: 'condition',
    label: 'Condition',
    icon: GitBranch,
    description: 'Branch based on logic',
  },
  {
    type: 'logic',
    subtype: 'transform',
    label: 'Transform Data',
    icon: Code2,
    description: 'Modify or map data',
  },
]

const TYPE_COLORS = {
  trigger: 'text-purple-500',
  action: 'text-blue-500',
  logic: 'text-orange-500',
}

const emit = defineEmits<{
  'drag-start': [nodeType: NodeType]
}>()

const onDragStart = (event: DragEvent, nodeType: NodeType) => {
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
  }
  emit('drag-start', nodeType)
}
</script>
