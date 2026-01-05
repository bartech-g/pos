# Timeline Scheduler - Quick Start Guide

## What Was Built

A fully interactive drag-and-drop timeline scheduler for manufacturing task scheduling with:

✅ **Drag tasks** from queue to machines
✅ **Working hours constraints** (tasks only scheduled during machine hours)
✅ **Multi-day spanning** (long tasks continue next working day)
✅ **Material compatibility** (only compatible tasks can be dropped)
✅ **Visual feedback** (green = valid, red = invalid drop)
✅ **Pessimistic updates** (save to DB first, then reload)
✅ **Date navigation** (Previous/Today/Next)
✅ **Zoom controls** (30-120px per hour)
✅ **Loading states** & **error handling**

## How to Use

### 1. Navigate to Schedule Page

Go to any of the schedule views:
- `/schedule/print` - Print machine scheduling
- `/schedule/cut` - Cut machine scheduling
- `/schedule/precut` - Precut machine scheduling

### 2. View the Timeline

**Left Side - Queue:**
- See all unscheduled tasks
- Search by code/name/material
- Filter by material type
- View total hours & stats

**Right Side - Timeline:**
- Each row = one machine
- Time runs left to right (00:00 → 24:00)
- Gray overlay = non-working hours
- Green highlight = working hours

### 3. Schedule a Task

**Drag & Drop:**
1. Click and hold a task card in the queue
2. Drag to a machine row
3. Position where you want to schedule it
4. Drop to schedule

**Visual Feedback:**
- Green background = valid drop (material compatible)
- Red background = invalid drop (incompatible material)
- Blue preview box = shows where task will be placed

**Auto-Adjustments:**
- Dropped time is rounded to nearest 30 minutes
- If dropped outside working hours, snaps to next available slot
- Long tasks automatically span multiple days

### 4. View Task Details

Click any task card to see:
- Full task information
- Material details
- Scheduled time range
- Current status & progress
- Option to move back to queue

### 5. Navigation & Controls

**Date Navigation:**
- **← Previous**: Go back one day
- **Today**: Jump to current date
- **Next →**: Go forward one day

**Zoom:**
- **-**: Zoom out (smaller hourly columns)
- **+**: Zoom in (larger hourly columns)
- Range: 30px - 120px per hour

**Refresh:**
- Click "Refresh" to reload all data from server

## Examples

### Example 1: Simple Scheduling

**Scenario:** Schedule a 2-hour print task

1. Find task "MONTIR-001" in queue (2h duration)
2. Drag to "Printer A" row
3. Drop at 08:00 position
4. Task scheduled 08:00 → 10:00 ✅

### Example 2: Multi-Day Task

**Scenario:** Schedule a 12-hour task (machine works 8hrs/day)

1. Machine working hours: 06:00 - 14:00 (8 hours)
2. Drag 12-hour task to machine
3. Drop at 10:00 Day 1
4. Result:
   - Day 1: 10:00 → 14:00 (4 hours)
   - Day 2: 06:00 → 14:00 (8 hours)
   - Total: 12 hours ✅

### Example 3: After-Hours Drop

**Scenario:** Accidentally drop task outside working hours

1. Machine working hours: 06:00 - 14:00
2. Drop task at 16:00 (after hours)
3. System auto-adjusts to next day 06:00 ✅

### Example 4: Material Incompatibility

**Scenario:** Try to schedule incompatible material

1. Task uses "Vinyl" material
2. Drag to machine that only handles "Plastic"
3. Drop zone turns RED
4. Drop is prevented ✅

## Task Status Colors

- **Gray** (PENDING): Unscheduled, in queue
- **Blue** (SCHEDULED): Scheduled, not started
- **Green** (IN_PROGRESS): Currently running
- **Yellow** (STOPPED): Paused/stopped
- **Gray faded** (COMPLETED): Finished

## Tips & Tricks

### Efficient Scheduling

1. **Use Search**: Filter queue to find specific tasks quickly
2. **Filter by Material**: Group tasks by material for batch scheduling
3. **Zoom Out**: See full day at a glance (30px/hour)
4. **Zoom In**: Precise positioning for short tasks (120px/hour)

### Working Hours

- Light green background = working hours (tasks can be scheduled)
- Gray overlay = non-working hours (tasks auto-snap out)
- Green dashed line = work start time
- Red dashed line = work end time

### Keyboard Shortcuts

- **Click task**: View details
- **Drag task**: Schedule on machine
- **Click outside modal**: Close details

## Troubleshooting

### "Task won't drop on machine"

**Cause:** Material incompatibility

**Solution:**
- Check task material (shown in card)
- Check machine compatible materials
- Use a different machine that handles this material

### "Task scheduled at wrong time"

**Cause:** Working hours auto-adjustment

**Solution:**
- Check machine working hours
- Task may have been snapped to next available slot
- Drop earlier in the day to avoid next-day scheduling

### "Can't drag task from timeline"

**Cause:** Only queue tasks are draggable

**Solution:**
- Click task → "Move to Queue" button
- Then drag from queue to reschedule

### "Data not updating"

**Cause:** Need to refresh

**Solution:**
- Click "Refresh" button
- Page auto-loads on mount, but manual refresh available

## What Happens Behind the Scenes

### When You Drop a Task:

1. **Calculate Times:**
   - Round drop time to 30-minute intervals
   - Snap to working hours if needed
   - Calculate end time based on duration
   - Handle multi-day spanning if necessary

2. **Validate:**
   - Check material compatibility
   - Ensure times are valid

3. **Save to Database:**
   - POST to `/api/tasks/:id/schedule`
   - Send machineId, scheduledStart, scheduledEnd

4. **Reload Data:**
   - Pessimistic update: reload from server
   - Ensures UI matches database exactly

5. **Show Result:**
   - Task appears on timeline
   - Removed from queue
   - Loading spinner shown during save

## Advanced Features

### Task Details Modal

Shows:
- Task code & name
- Material information
- Quantity & unit
- Estimated duration
- Current status & progress
- Scheduled time range
- Assigned machine

Actions:
- **Move to Queue**: Unschedule task

### Error Handling

Errors shown as toast notifications (bottom-right):
- Network errors
- Validation errors
- Server errors
- Auto-dismiss after 5 seconds
- Manual dismiss with × button

### Loading States

- **Task cards**: Spinner overlay during scheduling
- **Refresh button**: Shows "Loading..." text
- **Queue**: Spinner when fetching tasks

## Next Steps

1. **Test the Timeline**: Try drag-and-drop with sample data
2. **Review Documentation**: See TIMELINE-IMPLEMENTATION.md for technical details
3. **Customize**: Adjust colors, sizes, or behavior as needed
4. **Extend**: Add features like conflict detection or auto-scheduling

## File Locations

If you need to modify the timeline:

```
client/src/
├── components/timeline/
│   ├── TimelineView.vue       # Main container (controls, layout)
│   ├── TaskCard.vue           # Task appearance & drag behavior
│   ├── MachineRow.vue         # Drop zones & machine display
│   ├── TaskQueue.vue          # Queue sidebar
│   └── ...
├── composables/
│   ├── useScheduling.ts       # API calls & business logic
│   ├── useDragDrop.ts         # Drag state management
│   └── useWorkingHours.ts     # Working hours calculations
├── utils/
│   ├── dates.ts               # Date helpers
│   └── timeline.ts            # Position calculations
└── views/
    ├── SchedulePrintView.vue  # /schedule/print
    ├── ScheduleCutView.vue    # /schedule/cut
    └── SchedulePrecutView.vue # /schedule/precut
```

## Support

For help:
1. Check this guide
2. Review TIMELINE-IMPLEMENTATION.md for technical details
3. Check browser console for error messages
4. Verify backend API is running and accessible

---

**Enjoy scheduling! 🎉**
