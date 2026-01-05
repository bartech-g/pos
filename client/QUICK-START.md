# Quick Start Guide

## Prerequisites

1. Backend API running at `http://localhost:3000`
2. Node.js version 20.19.0 or 22.12.0+

## Setup

```bash
cd client
npm install
npm run dev
```

The app will start at `http://localhost:5173`

## First Steps

### 1. Create Materials
Navigate to [/materials](http://localhost:5173/materials)
- Click "Add Material"
- Enter material details (name, type, dimensions)
- Materials are used in machines and montirs

### 2. Create Machines
Navigate to [/machines](http://localhost:5173/machines)
- Click "Add Machine"
- Set machine type (PRINTER, CUTTER, PRECUT)
- Configure working hours
- Machines will be used for scheduling tasks

### 3. Create a Customer
You'll need customers before creating projects. The customer creation is integrated in the ProjectForm - just make sure you have some customers in your backend first.

### 4. Create a Project
Navigate to [/projects](http://localhost:5173/projects)
- Click "Add Project"
- Select customer
- Enter project details
- Set deadline

### 5. Add Production Sheets
Click on a project to view details
- Click "Add Production Sheet"
- Enter sheet number and details

### 6. Add Montirs
Click on a production sheet
- Click "Add Montir"
- Select material
- Enter quantity and details
- Check "Is Precut" if applicable

### 7. View Schedules
Navigate to the schedule views:
- [/schedule/print](http://localhost:5173/schedule/print) - Print tasks
- [/schedule/cut](http://localhost:5173/schedule/cut) - Cut tasks
- [/schedule/precut](http://localhost:5173/schedule/precut) - Precut tasks

**Note:** Timeline drag-and-drop will be implemented in the next phase.

## Common Workflows

### Workflow 1: New Project Setup
1. Create project → View project → Add production sheet
2. View production sheet → Add montir
3. Montir tasks are automatically created in the backend
4. View tasks in schedule views

### Workflow 2: Machine Management
1. Create machine
2. Set working hours (base and current)
3. Add materials the machine can handle
4. Schedule maintenance periods (future feature)

### Workflow 3: Scheduling (Current Basic Version)
1. View schedule page (print/cut/precut)
2. See pending tasks in queue
3. See scheduled tasks in timeline list
4. Drag-and-drop scheduling coming soon

## Troubleshooting

### API Connection Issues
- Check that backend is running at `http://localhost:3000`
- Verify `.env` file has correct `VITE_API_URL`
- Check browser console for CORS errors

### TypeScript Errors
```bash
npm run type-check
```

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Development Tips

### Hot Reload
Vite provides instant hot reload. Just save your files and see changes immediately.

### Vue DevTools
Install Vue DevTools browser extension for:
- Component inspection
- Pinia store state debugging
- Performance monitoring

### API Debugging
Check the Network tab in browser DevTools to see:
- API requests/responses
- Error details
- Request timing

## Next Steps

Once comfortable with the basics:
1. Implement drag-and-drop timeline
2. Add real-time updates with WebSockets
3. Implement advanced filtering and search
4. Add bulk operations
5. Create reports and exports
