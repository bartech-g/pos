# Timeline Scheduler Implementation

This document describes the interactive drag-and-drop timeline scheduler for the manufacturing POS application.

## Architecture Overview

The timeline scheduler is built with Vue 3 Composition API and consists of:

1. **Utilities** - Date and timeline calculation helpers
2. **Composables** - Reusable business logic
3. **Components** - UI building blocks
4. **Views** - Top-level pages

## File Structure

```
client/src/
├── utils/
│   ├── dates.ts              # Date manipulation and working hours logic
│   └── timeline.ts           # Timeline position calculations
├── composables/
│   ├── useScheduling.ts      # Task scheduling logic (API calls)
│   ├── useDragDrop.ts        # Drag-and-drop state management
│   └── useWorkingHours.ts    # Working hours calculations
├── components/timeline/
│   ├── TimelineView.vue      # Main container with controls
│   ├── TimelineGrid.vue      # Grid layout for machines
│   ├── TimelineHeader.vue    # Time markers header
│   ├── MachineRow.vue        # Individual machine row with drop zone
│   ├── TaskCard.vue          # Draggable task card
│   ├── TaskQueue.vue         # Queue of unscheduled tasks
│   └── WorkingHoursOverlay.vue # Visual working hours indicator
└── views/
    ├── SchedulePrintView.vue
    ├── ScheduleCutView.vue
    └── SchedulePrecutView.vue
```

## Core Concepts

### 1. Timeline Grid Layout

The timeline uses CSS Grid with:
- **Rows**: One per machine
- **Columns**: Fixed width (200px) for machine labels, then scrollable timeline
- **Hour width**: Configurable (default 60px per hour)

```
┌─────────────┬──────────────────────────────────────────┐
│  Machine    │   Timeline (24 hours × 60px = 1440px)   │
│   Label     │                                          │
│  (200px)    │         [===== Task =====]               │
└─────────────┴──────────────────────────────────────────┘
```

### 2. Position Calculation

Tasks are positioned absolutely within the timeline using pixel calculations:

```typescript
// Calculate task position from scheduledStart and scheduledEnd
const minutesFromDayStart = differenceInMinutes(scheduledStart, dayStart);
const left = (minutesFromDayStart / 60) * hourWidth;
const width = (durationMinutes / 60) * hourWidth;
```

### 3. Working Hours Logic

Tasks can only be scheduled during machine working hours:

- If dropped **before** working hours → snaps to work start
- If dropped **after** working hours → moves to next day
- If task **spans multiple days** → continues on next working day

Example:
```
Machine working hours: 06:00 - 14:00 (8 hours)
Task duration: 12 hours

Drop at 10:00 Day 1:
  Start: Day 1 10:00
  End:   Day 2 14:00 (4 hours Day 1 + 8 hours Day 2)
```

Implementation:
```typescript
function calculateEndTime(
  startTime: Date,
  durationHours: number,
  workingHours: { start: string; end: string }
): Date {
  let remainingHours = durationHours;
  let currentTime = startTime;

  while (remainingHours > 0) {
    const dayStart = setTimeOnDate(currentTime, workingHours.start);
    const dayEnd = setTimeOnDate(currentTime, workingHours.end);

    if (currentTime < dayStart) {
      currentTime = dayStart;
    }

    const hoursAvailableToday = differenceInHours(dayEnd, currentTime);

    if (hoursAvailableToday >= remainingHours) {
      return addHours(currentTime, remainingHours);
    } else {
      remainingHours -= hoursAvailableToday;
      currentTime = addDays(dayStart, 1);
    }
  }

  return currentTime;
}
```

### 4. Drag & Drop Flow

#### Step 1: Drag Start (from Queue)
```typescript
function onDragStart(task: MontirTask, event: DragEvent) {
  draggedTask.value = task;
  event.dataTransfer.effectAllowed = 'move';
}
```

#### Step 2: Drop Zone Validation
```typescript
function canDropOnMachine(task: MontirTask, machine: Machine): boolean {
  const taskMaterialId = task.montir?.materialId;
  const machineMaterials = machine.materials?.map(m => m.materialId) || [];
  return machineMaterials.includes(taskMaterialId);
}
```

#### Step 3: Calculate Drop Time
```typescript
function onDrop(event: DragEvent, machine: Machine) {
  const rect = dropZone.getBoundingClientRect();
  const mouseX = event.clientX - rect.left;
  const dropTime = calculateTimeFromPixel(mouseX, { hourWidth, dayStart });
  const roundedTime = roundTime(dropTime, 30); // Round to 30 min

  scheduleTask(draggedTask, machine, roundedTime);
}
```

#### Step 4: Schedule Task (Pessimistic Update)
```typescript
async function scheduleTask(task, machine, dropTime) {
  // 1. Calculate scheduled times
  const scheduledStart = snapToWorkingHours(dropTime, machine.workingHours);
  const scheduledEnd = calculateEndTime(
    scheduledStart,
    task.estimatedDuration,
    machine.workingHours
  );

  // 2. Save to database
  await tasksApi.scheduleTask(task.id, {
    machineId: machine.id,
    scheduledStart: scheduledStart.toISOString(),
    scheduledEnd: scheduledEnd.toISOString(),
    estimatedDuration: task.estimatedDuration
  });

  // 3. Reload from server (pessimistic update)
  await refreshTimeline(task.processType);
}
```

### 5. Material Compatibility

Only tasks with compatible materials can be dropped on a machine:

```typescript
// Machine has materials it can process
const machine = {
  id: "m1",
  materials: [
    { materialId: "mat1", quantityPerHour: 100 },
    { materialId: "mat2", quantityPerHour: 150 }
  ]
};

// Task material must match one of machine's materials
const task = {
  id: "t1",
  montir: {
    materialId: "mat1" // ✅ Can drop on machine
  }
};
```

Drop zones show visual feedback:
- **Green background**: Valid drop (material compatible)
- **Red background**: Invalid drop (material incompatible)

## Component API

### TimelineView.vue

Main container component that orchestrates the timeline.

**Props:**
```typescript
interface Props {
  processType: 'PRINT' | 'CUT' | 'PRECUT';
}
```

**Features:**
- Date navigation (Previous/Today/Next)
- Zoom controls (30px - 120px per hour)
- Auto-refresh data on mount
- Task details modal
- Error handling with toast notifications

**Usage:**
```vue
<TimelineView process-type="PRINT" />
```

### TaskCard.vue

Draggable task card component.

**Props:**
```typescript
interface Props {
  task: MontirTask;
  isDragging?: boolean;
  isLoading?: boolean;
  customStyle?: Record<string, string>;
}
```

**Events:**
```typescript
interface Emits {
  dragStart: [task: MontirTask, event: DragEvent];
  dragEnd: [event: DragEvent];
  click: [task: MontirTask];
}
```

**Status Colors:**
- `PENDING`: Gray (`bg-gray-100 border-gray-400`)
- `SCHEDULED`: Blue (`bg-blue-100 border-blue-500`)
- `IN_PROGRESS`: Green (`bg-green-100 border-green-500`)
- `STOPPED`: Yellow (`bg-yellow-100 border-yellow-500`)
- `COMPLETED`: Gray with opacity (`bg-gray-200 opacity-70`)

### MachineRow.vue

Individual machine row with drop zone for scheduling.

**Props:**
```typescript
interface Props {
  machine: Machine;
  tasks: MontirTask[];
  hourWidth: number;
  dayStart: Date;
}
```

**Events:**
```typescript
interface Emits {
  taskDrop: [task: MontirTask, machine: Machine, dropTime: Date];
  taskClick: [task: MontirTask];
  taskDragStart: [task: MontirTask];
}
```

**Features:**
- Material compatibility validation
- Drop preview indicator
- Working hours overlay
- Visual feedback for valid/invalid drops

### TaskQueue.vue

Queue of unscheduled tasks.

**Props:**
```typescript
interface Props {
  tasks: MontirTask[];
}
```

**Features:**
- Search by code, name, or material
- Filter by material
- Statistics (total hours, avg duration)
- Drag-and-drop support
- Empty state

### WorkingHoursOverlay.vue

Visual overlay showing working and non-working hours.

**Props:**
```typescript
interface Props {
  startTime: string;  // "HH:mm" (e.g., "06:00")
  endTime: string;    // "HH:mm" (e.g., "14:00")
  dayStart: Date;
  hourWidth: number;
}
```

**Visual Indicators:**
- Light green background for working hours
- Gray overlay for non-working hours
- Green dashed line at work start
- Red dashed line at work end

## Composables

### useScheduling.ts

Handles task scheduling with pessimistic updates.

```typescript
const {
  isScheduling,
  schedulingTaskId,
  error,
  scheduleTask,
  unscheduleTask,
  updateTaskStatus,
  refreshTimeline,
  isTaskScheduling,
  clearError
} = useScheduling();

// Schedule a task
await scheduleTask(task, machine, dropTime);

// Unschedule a task
await unscheduleTask(task, 'Moved back to queue');

// Check if task is being scheduled
if (isTaskScheduling(taskId)) {
  // Show loading indicator
}
```

### useDragDrop.ts

Manages drag-and-drop state globally.

```typescript
const {
  draggedTask,
  isDragging,
  dragOverMachineId,
  startDrag,
  endDrag,
  setDragOverMachine,
  canDropOnMachine,
  isTaskDragging,
  isValidDropTarget
} = useDragDrop();

// Start dragging
startDrag(task, event);

// Check if can drop
if (canDropOnMachine(task, machine)) {
  // Allow drop
}

// End dragging
endDrag();
```

### useWorkingHours.ts

Working hours calculations for a machine.

```typescript
const machine = ref(someMachine);
const {
  workingHours,
  workingHoursDuration,
  calculateTaskEnd,
  snapToValidTime,
  isValidTime,
  getWorkingHoursForDay
} = useWorkingHours(machine);

// Calculate when task ends
const endTime = calculateTaskEnd(startTime, 5.5); // 5.5 hours

// Snap to working hours
const validTime = snapToValidTime(someTime);
```

## API Integration

### Endpoints Used

```typescript
// Get unscheduled tasks
GET /api/tasks/queue?processType=PRINT
Response: MontirTask[]

// Get scheduled tasks
GET /api/tasks/timeline?processType=PRINT
Response: MontirTask[]

// Schedule a task
POST /api/tasks/:id/schedule
Body: {
  machineId: string;
  scheduledStart: string; // ISO datetime
  scheduledEnd: string;   // ISO datetime
  estimatedDuration?: string;
}
Response: MontirTask

// Unschedule a task
POST /api/tasks/:id/unschedule
Body: {
  reason?: string;
}
Response: MontirTask

// Update task status
PATCH /api/tasks/:id/status
Body: {
  status: 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'STOPPED';
  progress?: number;
}
Response: MontirTask
```

### Store Integration

```typescript
import { useTasksStore } from '@/stores/tasks';
import { useMachinesStore } from '@/stores/machines';

const tasksStore = useTasksStore();
const machinesStore = useMachinesStore();

// Load data
await machinesStore.fetchMachines();
await tasksStore.fetchQueueTasks('PRINT');
await tasksStore.fetchScheduledTasks('PRINT');

// Access data
const queueTasks = tasksStore.queueTasks;
const scheduledTasks = tasksStore.scheduledTasks;
const machines = machinesStore.machines;
```

## Styling

The timeline uses TailwindCSS for styling. Key classes:

```css
/* Timeline grid */
.machine-row {
  display: grid;
  grid-template-columns: 200px 1fr;
  height: 80px;
}

/* Timeline track (scrollable) */
.timeline-track {
  position: relative;
  min-width: 1440px; /* 24 hours × 60px */
}

/* Task card positioning */
.task-card {
  position: absolute;
  /* left and width calculated dynamically */
}

/* Drag states */
.task-card.cursor-move { /* Draggable */ }
.task-card.opacity-50 { /* Being dragged */ }
.timeline-track.bg-green-50 { /* Valid drop zone */ }
.timeline-track.bg-red-50 { /* Invalid drop zone */ }
```

## Error Handling

1. **Network Errors**: Caught in composables, displayed as toast notifications
2. **Validation Errors**: Material incompatibility prevents drop
3. **Loading States**: Shown on individual task cards during scheduling
4. **Optimistic vs Pessimistic**: Uses pessimistic updates (save first, then reload)

## Performance Considerations

1. **Task Filtering**: Computed properties for efficient filtering
2. **Event Delegation**: Uses native drag events
3. **Minimal Re-renders**: Reactive refs for specific state changes
4. **Lazy Loading**: Only loads tasks for current process type

## Future Enhancements

Potential improvements:
- Multi-select tasks for batch scheduling
- Conflict detection (overlapping tasks)
- Automatic optimal scheduling
- Week/month view modes
- Print/export timeline
- Real-time updates via WebSocket
- Undo/redo functionality
- Task dependencies

## Troubleshooting

### Tasks not appearing on timeline

Check:
1. Task has `scheduledStart` and `scheduledEnd` set
2. Task `machineId` matches a machine in the filtered list
3. Task `processType` matches the current view
4. Date is within the current day view

### Drag-and-drop not working

Check:
1. Task is in `PENDING` status
2. Task has no `machineId` (not scheduled)
3. Browser supports native drag-and-drop
4. No conflicting event handlers

### Working hours not displaying correctly

Check:
1. Machine has valid `currentWorkStart` and `currentWorkEnd`
2. Times are in "HH:mm" format
3. `hourWidth` and `dayStart` props are correct

## Testing

Example test scenarios:

```typescript
describe('Timeline Scheduler', () => {
  it('should calculate task position correctly', () => {
    const position = calculateTaskPosition(
      '2024-01-05T10:00:00',
      '2024-01-05T12:00:00',
      { hourWidth: 60, dayStart: startOfDay(new Date('2024-01-05')) }
    );
    expect(position.left).toBe(600); // 10 hours × 60px
    expect(position.width).toBe(120); // 2 hours × 60px
  });

  it('should handle multi-day tasks', () => {
    const endTime = calculateEndTime(
      new Date('2024-01-05T10:00:00'),
      12, // 12 hours
      { start: '06:00', end: '14:00' } // 8 hour workday
    );
    expect(format(endTime, 'yyyy-MM-dd HH:mm')).toBe('2024-01-06 14:00');
  });

  it('should validate material compatibility', () => {
    const canDrop = canDropOnMachine(task, machine);
    expect(canDrop).toBe(true);
  });
});
```

## Support

For issues or questions about the timeline implementation:
1. Check this documentation
2. Review component source code
3. Check browser console for errors
4. Verify API responses match expected format
