# Manufacturing Scheduler Frontend

Vue 3 + TypeScript frontend for the paper POS display manufacturing scheduler application.

## Tech Stack

- **Vue 3** with Composition API (`<script setup>`)
- **TypeScript** (strict mode)
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Pinia** - State management
- **Vue Router** - Routing
- **Axios** - HTTP client

## Project Structure

```
client/
├── src/
│   ├── api/               # API client layer
│   │   ├── client.ts      # Axios instance with interceptors
│   │   ├── machines.ts    # Machine API endpoints
│   │   ├── materials.ts   # Material API endpoints
│   │   ├── projects.ts    # Project/ProductionSheet/Customer API
│   │   ├── montirs.ts     # Montir API endpoints
│   │   └── tasks.ts       # Task API endpoints
│   ├── types/
│   │   └── index.ts       # TypeScript interfaces and types
│   ├── stores/            # Pinia stores
│   │   ├── machines.ts    # Machine state management
│   │   ├── materials.ts   # Material state management
│   │   ├── projects.ts    # Project/ProductionSheet/Customer state
│   │   ├── montirs.ts     # Montir state management
│   │   └── tasks.ts       # Task state management
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.vue    # Main layout wrapper
│   │   │   └── AppNav.vue       # Navigation component
│   │   ├── forms/
│   │   │   ├── MachineForm.vue
│   │   │   ├── MaterialForm.vue
│   │   │   ├── ProjectForm.vue
│   │   │   └── MontirForm.vue
│   │   └── ui/           # Reusable UI components
│   │       ├── Button.vue
│   │       ├── Input.vue
│   │       ├── Select.vue
│   │       └── Modal.vue
│   ├── views/
│   │   ├── MachinesView.vue           # CRUD for machines
│   │   ├── MaterialsView.vue          # CRUD for materials
│   │   ├── ProjectsView.vue           # List projects
│   │   ├── ProjectDetailView.vue      # Project details + production sheets
│   │   ├── ProductionSheetView.vue    # Production sheet + montirs
│   │   ├── SchedulePrintView.vue      # Print timeline (placeholder)
│   │   ├── ScheduleCutView.vue        # Cut timeline (placeholder)
│   │   └── SchedulePrecutView.vue     # Precut timeline (placeholder)
│   ├── router/
│   │   └── index.ts       # Route configuration
│   ├── App.vue
│   └── main.ts
└── .env                   # Environment variables
```

## Environment Setup

The `.env` file contains:
```
VITE_API_URL=http://localhost:3000
```

## Available Routes

- `/` - Redirects to `/projects`
- `/projects` - List all projects
- `/projects/:id` - View project details and production sheets
- `/production-sheets/:id` - View production sheet and montirs
- `/machines` - Manage machines (CRUD)
- `/materials` - Manage materials (CRUD)
- `/schedule/print` - Print task scheduling timeline
- `/schedule/cut` - Cut task scheduling timeline
- `/schedule/precut` - Precut task scheduling timeline

## Key Features Implemented

### 1. API Client (`src/api/`)
- Centralized Axios instance with base URL configuration
- Request/response interceptors for error handling
- Full TypeScript typing for all API calls
- Complete coverage of backend endpoints:
  - Machines (CRUD + materials + working hours + maintenance)
  - Materials (CRUD)
  - Projects (CRUD + production sheets + customers)
  - Montirs (CRUD)
  - Tasks (CRUD + queue + timeline + scheduling)

### 2. State Management (`src/stores/`)
- Pinia stores with Composition API
- Each store includes:
  - Reactive state (data, loading, error)
  - Computed getters (filtering, lookups)
  - Async actions with error handling
- Stores auto-update local state after API calls

### 3. Reusable Components

**UI Components:**
- `Button` - Multiple variants (primary, secondary, danger, success, ghost), sizes, loading state
- `Input` - Text, number, date, time inputs with validation and error display
- `Select` - Dropdown with options, validation, and error display
- `Modal` - Teleported modal with customizable size, title, and close behavior

**Form Components:**
- All forms use Composition API
- Built-in validation
- Support for create and edit modes
- Loading states
- Error handling

**Layout Components:**
- `AppLayout` - Main page wrapper with navigation
- `AppNav` - Top navigation bar with dropdown for schedules

### 4. Views

**CRUD Pages:**
- Modern, responsive design with TailwindCSS
- Loading states with spinners
- Error messages
- Empty states with helpful messages
- Modal-based forms for create/edit

**Timeline Pages:**
- Machine list sidebar
- Task queue sidebar
- Timeline placeholder (ready for drag-and-drop implementation)
- Displays scheduled tasks in list format

### 5. TypeScript Types
Complete type definitions for:
- All enums (MachineType, MaterialType, TaskStatus, ProcessType)
- All data models (Machine, Material, Project, ProductionSheet, Montir, MontirTask, etc.)
- All DTO types for create/update operations
- API response and error types
- Store state types

## Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type check
npm run type-check

# Build for production
npm run build
```

## What's NOT Implemented (Future Work)

1. **Drag-and-Drop Timeline**
   - The timeline views are placeholders
   - Drag-and-drop scheduling will be added in the next phase
   - Interactive Gantt chart-style timeline

2. **Real-time Updates**
   - WebSocket connections for live task updates
   - Auto-refresh when tasks change

3. **Advanced Features**
   - Task filtering and search
   - Bulk operations
   - Export functionality
   - Advanced scheduling algorithms
   - Conflict detection and resolution

## Design Decisions

1. **Composition API over Options API** - Modern, more TypeScript-friendly
2. **Pinia over Vuex** - Official recommendation, better TypeScript support
3. **Modal forms over inline forms** - Cleaner UX, less page clutter
4. **Centralized error handling** - Axios interceptors handle common error cases
5. **Optimistic updates** - Stores update immediately after successful API calls
6. **Lazy-loaded routes** - Improved initial load performance

## Notes for Existing Old Files

Some view files existed before this rebuild (CustomersView, HomeView, MontirsView, TasksView, etc.). The new structure focuses on:
- Projects as the entry point
- Production sheets accessed through projects
- Montirs accessed through production sheets
- Schedules as separate timeline views by process type

The old files can be removed or updated to match the new architecture as needed.
