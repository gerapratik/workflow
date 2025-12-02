# Workflow Builder

A visual automation tool built with Vue 3, TypeScript, and Vue Flow. Allows users to design, validate, and execute logic flows via a drag-and-drop interface.

## Tech Stack

- **Framework:** Vue 3 (Composition API)
- **State Management:** Pinia
- **Graph Library:** Vue Flow
- **Language:** TypeScript
- **Build Tool:** Vite

## Key Features

- **Visual Canvas:** Drag-and-drop nodes with 15px grid snapping.
- **Node Support:** Webhooks, Conditions, HTTP Requests, and Data Transformation.
- **Validation:** Automatic cycle detection (prevents infinite loops) and form validation.
- **Execution Engine:** Runs flows based on topological sorting.
- **Persistence:** Auto-saves to localStorage + Manual JSON export/import.
- **History:** Undo/Redo stack.

## Keyboard Shortcuts

- **Delete / Backspace:** Remove selected nodes or edges
- **Cmd/Ctrl + Click:** Select multiple nodes
- **Cmd/Ctrl + Z:** Undo
- **Cmd/Ctrl + Shift + Z:** Redo
- **Cmd/Ctrl + D:** Duplicate node
- **Tab:** Cycle through nodes

## Setup & Run

### 1. Installation

Node.js 18+ is required.

```
git clone [https://github.com/yourusername/workflow-builder.git](https://github.com/yourusername/workflow-builder.git)
cd workflow-builder
npm install
### 2. Development
Runs the app in development mode at http://localhost:5173.
```

npm run dev

### 3. Build

npm run build

### 4. Flow

Design: User connects nodes on the canvas.

Validate: Graph is checked for disconnected nodes or circular dependencies.

Execute: Engine sorts nodes by dependency and executes them sequentially.
