import { Router } from 'express';
import { db, montirTasks, machines } from '../db/index.js';
import { eq, and, isNull, isNotNull, gte, lte } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// Validation schemas
const scheduleTaskSchema = z.object({
  machineId: z.uuid(),
  scheduledStart: z.iso.date(),
  scheduledEnd: z.iso.date(),
  estimatedDuration: z.number().positive().optional(),
});

const updateTaskStatusSchema = z.object({
  status: z.enum(['PENDING', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'STOPPED']),
  progress: z.number().int().min(0).max(100).optional(),
  actualStart: z.iso.date().optional(),
  actualEnd: z.iso.date().optional(),
  stoppedReason: z.string().optional(),
});

const unscheduleTaskSchema = z.object({
  reason: z.string().optional(),
});

const updateTaskSchema = z.object({
  quantity: z.number().int().positive().optional(),
  estimatedDuration: z.number().positive().optional(),
  progress: z.number().int().min(0).max(100).optional(),
});

// ============================================================================
// GET /api/tasks - List all tasks (with filters)
// ============================================================================
router.get('/', async (req, res, next) => {
  try {
    const { processType, status, machineId, startDate, endDate } = req.query;

    let query = db.query.montirTasks.findMany({
      with: {
        montir: {
          with: {
            material: true,
            productionSheet: {
              with: {
                project: {
                  with: {
                    customer: true,
                  },
                },
              },
            },
          },
        },
        machine: true,
      },
      orderBy: (montirTasks, { asc, desc }) => [
        desc(montirTasks.scheduledStart),
        asc(montirTasks.queuePosition),
      ],
    });

    // Note: Filtering would need to be done manually or use where clause
    // For now, return all and let client filter, or implement proper where conditions

    const tasks = await query;

    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/tasks/queue - Get tasks in queue (not scheduled)
// ============================================================================
router.get('/queue', async (req, res, next) => {
  try {
    const { processType } = req.query;

    const queuedTasks = await db.query.montirTasks.findMany({
      where: and(
        isNull(montirTasks.machineId),
        eq(montirTasks.status, 'PENDING'),
        processType && typeof processType === 'string'
          ? eq(montirTasks.processType, processType as any)
          : undefined
      ),
      with: {
        montir: {
          with: {
            material: true,
            productionSheet: {
              with: {
                project: {
                  with: {
                    customer: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: (montirTasks, { asc }) => [asc(montirTasks.queuePosition)],
    });

    res.json(queuedTasks);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/tasks/timeline - Get scheduled tasks for timeline
// ============================================================================
router.get('/timeline', async (req, res, next) => {
  try {
    const { processType, startDate, endDate } = req.query;

    const scheduledTasks = await db.query.montirTasks.findMany({
      where: and(
        isNotNull(montirTasks.machineId),
        isNotNull(montirTasks.scheduledStart),
        processType && typeof processType === 'string'
          ? eq(montirTasks.processType, processType as any)
          : undefined
      ),
      with: {
        montir: {
          with: {
            material: true,
            productionSheet: {
              with: {
                project: {
                  with: {
                    customer: true,
                  },
                },
              },
            },
          },
        },
        machine: true,
      },
      orderBy: (montirTasks, { asc }) => [asc(montirTasks.scheduledStart)],
    });

    res.json(scheduledTasks);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/tasks/:id - Get single task
// ============================================================================
router.get('/:id', async (req, res, next) => {
  try {
    const task = await db.query.montirTasks.findFirst({
      where: eq(montirTasks.id, req.params.id),
      with: {
        montir: {
          with: {
            material: true,
            productionSheet: {
              with: {
                project: {
                  with: {
                    customer: true,
                  },
                },
              },
            },
          },
        },
        machine: true,
      },
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/tasks/:id/schedule - Schedule a task on a machine
// ============================================================================
router.post('/:id/schedule', async (req, res, next) => {
  try {
    const data = scheduleTaskSchema.parse(req.body);

    // Verify machine exists
    const machine = await db.query.machines.findFirst({
      where: eq(machines.id, data.machineId),
    });

    if (!machine) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    // Update task
    const [updated] = await db
      .update(montirTasks)
      .set({
        machineId: data.machineId,
        scheduledStart: new Date(data.scheduledStart),
        scheduledEnd: new Date(data.scheduledEnd),
        estimatedDuration: data.estimatedDuration?.toString(),
        status: 'SCHEDULED',
        queuePosition: null, // Remove from queue
        updatedAt: new Date(),
      })
      .where(eq(montirTasks.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Fetch complete task
    const completeTask = await db.query.montirTasks.findFirst({
      where: eq(montirTasks.id, updated.id),
      with: {
        montir: {
          with: {
            material: true,
          },
        },
        machine: true,
      },
    });

    res.json(completeTask);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// POST /api/tasks/:id/unschedule - Move task back to queue
// ============================================================================
router.post('/:id/unschedule', async (req, res, next) => {
  try {
    const data = unscheduleTaskSchema.parse(req.body);
    const { reason } = data;

    // Get current max queue position for this process type
    const task = await db.query.montirTasks.findFirst({
      where: eq(montirTasks.id, req.params.id),
    });

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const queueTasks = await db.query.montirTasks.findMany({
      where: and(
        eq(montirTasks.processType, task.processType),
        isNull(montirTasks.machineId)
      ),
    });

    const maxQueuePosition = queueTasks.reduce((max, t) =>
      t.queuePosition && t.queuePosition > max ? t.queuePosition : max, 0
    );

    // Update task
    const [updated] = await db
      .update(montirTasks)
      .set({
        machineId: null,
        scheduledStart: null,
        scheduledEnd: null,
        status: 'STOPPED',
        queuePosition: maxQueuePosition + 1,
        stoppedAt: new Date(),
        stoppedReason: reason || 'Unscheduled by user',
        updatedAt: new Date(),
      })
      .where(eq(montirTasks.id, req.params.id))
      .returning();

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PATCH /api/tasks/:id/status - Update task status
// ============================================================================
router.patch('/:id/status', async (req, res, next) => {
  try {
    const data = updateTaskStatusSchema.parse(req.body);

    const updateData: any = {
      status: data.status,
      updatedAt: new Date(),
    };

    if (data.progress !== undefined) {
      updateData.progress = data.progress;
    }

    if (data.status === 'IN_PROGRESS' && data.actualStart) {
      updateData.actualStart = new Date(data.actualStart);
    }

    if (data.status === 'COMPLETED' && data.actualEnd) {
      updateData.actualEnd = new Date(data.actualEnd);
      updateData.progress = 100;
    }

    if (data.status === 'STOPPED' && data.stoppedReason) {
      updateData.stoppedAt = new Date();
      updateData.stoppedReason = data.stoppedReason;
    }

    const [updated] = await db
      .update(montirTasks)
      .set(updateData)
      .where(eq(montirTasks.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PATCH /api/tasks/:id - Update task details
// ============================================================================
router.patch('/:id', async (req, res, next) => {
  try {
    const data = updateTaskSchema.parse(req.body);

    const updateData: any = {
      ...data,
      updatedAt: new Date(),
    };

    if (data.estimatedDuration !== undefined) {
      updateData.estimatedDuration = data.estimatedDuration.toString();
    }

    const [updated] = await db
      .update(montirTasks)
      .set(updateData)
      .where(eq(montirTasks.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// DELETE /api/tasks/:id - Delete task
// ============================================================================
router.delete('/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(montirTasks)
      .where(eq(montirTasks.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

export default router;