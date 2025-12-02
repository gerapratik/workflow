import type { Node } from "@vue-flow/core";

export type NodeType = "trigger" | "action" | "logic";

export type TriggerSubtype = "manual" | "webhook";
export type ActionSubtype = "http" | "email" | "sms";
export type LogicSubtype = "condition" | "transform";

export interface NodeConfig {
  [key: string]: any;
}

export interface WorkflowNode extends Node {
  type?: string;
  data: {
    label: string;
    subtype: TriggerSubtype | ActionSubtype | LogicSubtype;
    config: NodeConfig;
    status?: "idle" | "running" | "success" | "error" | "pending" | "skipped";
    error?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  label?: string;
  data?: {
    label?: string;
    condition?: boolean;
  };
}

export interface ExecutionLog {
  nodeId: string;
  timestamp: number;
  status: "running" | "success" | "error" | "skipped";
  message?: string;
  data?: any;
}

export interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  history: {
    past: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
    future: { nodes: WorkflowNode[]; edges: WorkflowEdge[] }[];
  };
  execution: {
    isRunning: boolean;
    isPaused: boolean;
    currentNodeId: string | null;
    logs: ExecutionLog[];
  };
}

export interface NodeSchema {
  fields: FieldSchema[];
}

export interface FieldSchema {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "textarea" | "url" | "email";
  required?: boolean;
  placeholder?: string;
  options?: { label: string; value: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    message?: string;
  };
}

export const NODE_SCHEMAS: Record<string, NodeSchema> = {
  manual: {
    fields: [
      {
        name: "triggerName",
        label: "Trigger Name",
        type: "text",
        required: true,
        placeholder: "e.g., Start Workflow",
      },
    ],
  },
  webhook: {
    fields: [
      {
        name: "url",
        label: "Webhook URL",
        type: "url",
        required: true,
        placeholder: "https://api.example.com/webhook",
      },
      {
        name: "method",
        label: "HTTP Method",
        type: "select",
        required: true,
        options: [
          { label: "POST", value: "POST" },
          { label: "GET", value: "GET" },
          { label: "PUT", value: "PUT" },
        ],
      },
    ],
  },
  http: {
    fields: [
      {
        name: "url",
        label: "Request URL",
        type: "url",
        required: true,
        placeholder: "https://api.example.com/endpoint",
      },
      {
        name: "method",
        label: "HTTP Method",
        type: "select",
        required: true,
        options: [
          { label: "GET", value: "GET" },
          { label: "POST", value: "POST" },
          { label: "PUT", value: "PUT" },
          { label: "DELETE", value: "DELETE" },
        ],
      },
      {
        name: "headers",
        label: "Headers (JSON)",
        type: "textarea",
        placeholder: '{"Content-Type": "application/json"}',
      },
      {
        name: "body",
        label: "Request Body (JSON)",
        type: "textarea",
        placeholder: '{"key": "value"}',
      },
    ],
  },
  email: {
    fields: [
      {
        name: "to",
        label: "To Email",
        type: "email",
        required: true,
        placeholder: "user@example.com",
      },
      {
        name: "subject",
        label: "Subject",
        type: "text",
        required: true,
        placeholder: "Email subject",
      },
      {
        name: "body",
        label: "Message Body",
        type: "textarea",
        required: true,
        placeholder: "Email content...",
      },
    ],
  },
  sms: {
    fields: [
      {
        name: "to",
        label: "Phone Number",
        type: "text",
        required: true,
        placeholder: "+1234567890",
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
        required: true,
        placeholder: "SMS content...",
        validation: {
          max: 160,
          message: "SMS messages must be 160 characters or less",
        },
      },
    ],
  },
  condition: {
    fields: [
      {
        name: "field",
        label: "Field to Check",
        type: "text",
        required: true,
        placeholder: "e.g., status",
      },
      {
        name: "operator",
        label: "Operator",
        type: "select",
        required: true,
        options: [
          { label: "Equals (==)", value: "==" },
          { label: "Not Equals (!=)", value: "!=" },
          { label: "Greater Than (>)", value: ">" },
          { label: "Less Than (<)", value: "<" },
          { label: "Contains", value: "contains" },
        ],
      },
      {
        name: "value",
        label: "Value",
        type: "text",
        required: true,
        placeholder: "Expected value",
      },
    ],
  },
  transform: {
    fields: [
      {
        name: "operation",
        label: "Transform Operation",
        type: "select",
        required: true,
        options: [
          { label: "Map Fields", value: "map" },
          { label: "Filter Data", value: "filter" },
          { label: "Format Date", value: "format_date" },
          { label: "Convert Type", value: "convert" },
        ],
      },
      {
        name: "config",
        label: "Configuration (JSON)",
        type: "textarea",
        required: true,
        placeholder: '{"from": "input", "to": "output"}',
      },
    ],
  },
};
