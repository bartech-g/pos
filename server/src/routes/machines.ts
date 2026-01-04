import { Router } from 'express';
import { db, machines, machineMaterials, machineWorkingHours, machineMaintenance } from '../db/index.js';
import { eq, and, gte, lte } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// Validation schemas
const createMachineSchema = z.object({
  name: z.string().min(1).max(255),
  type: z.enum(['PRINTER', 'CUTTER', 'PRECUT', 'OTHER']),
  baseWorkStart: z.string().regex(/^\d{2}:\d{2}$/), // HH:MM format
  baseWorkEnd: z.string().regex(/^\d{2}:\d{2}$/),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

const updateMachineSchema = createMachineSchema.partial();

const addMachineMaterialSchema = z.object({
  materialId: z.string().uuid(),
  quantityPerHour: z.number().positive(),
  quantityPerSheet: z.number().int().positive().optional(),
  batchSize: z.number().int().positive().optional(),
});

const setWorkingHoursSchema = z.object({
  date: z.string().datetime(),
  workStart: z.string().regex(/^\d{2}:\d{2}$/),
  workEnd: z.string().regex(/^\d{2}:\d{2}$/),
  isOvertime: z.boolean().optional(),
  notes: z.string().optional(),
});

const setMaintenanceSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  reason: z.string().optional(),
});

// ============================================================================
// GET /api/machines - List all machines
// ============================================================================
router.get('/', async (req, res, next) => {
  try {
    const allMachines = await db.query.machines.findMany({
      where: eq(machines.isActive, true),
      with: {
        materials: {
          with: {
            material: true,
          },
        },
      },
      orderBy: (machines, { asc }) => [asc(machines.name)],
    });

    res.json(allMachines);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/machines/:id - Get single machine
// ============================================================================
router.get('/:id', async (req, res, next) => {
  try {
    const machine = await db.query.machines.findFirst({
      where: eq(machines.id, req.params.id),
      with: {
        materials: {
          with: {
            material: true,
          },
        },
        workingHours: true,
        maintenance: {
          where: eq(machineMaintenance.isActive, true),
        },
      },
    });

    if (!machine) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    res.json(machine);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/machines - Create new machine
// ============================================================================
router.post('/', async (req, res, next) => {
  try {
    const data = createMachineSchema.parse(req.body);

    const [newMachine] = await db.insert(machines).values({
      ...data,
      currentWorkStart: data.baseWorkStart,
      currentWorkEnd: data.baseWorkEnd,
      currentScheduleFrom: new Date(),
    }).returning();

    res.status(201).json(newMachine);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PATCH /api/machines/:id - Update machine
// ============================================================================
router.patch('/:id', async (req, res, next) => {
  try {
    const data = updateMachineSchema.parse(req.body);

    const [updated] = await db
      .update(machines)
      .set(data)
      .where(eq(machines.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Machine not found' });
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
// DELETE /api/machines/:id - Soft delete machine
// ============================================================================
router.delete('/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .update(machines)
      .set({ isActive: false })
      .where(eq(machines.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Machine not found' });
    }

    res.json({ message: 'Machine deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/machines/:id/materials - Add material to machine
// ============================================================================
router.post('/:id/materials', async (req, res, next) => {
  try {
    const data = addMachineMaterialSchema.parse(req.body);

    const [machineMaterial] = await db.insert(machineMaterials).values({
      machineId: req.params.id,
      materialId: data.materialId,
      quantityPerHour: data.quantityPerHour.toString(),
      quantityPerSheet: data.quantityPerSheet,
      batchSize: data.batchSize,
    }).returning();

    res.status(201).json(machineMaterial);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// DELETE /api/machines/:id/materials/:materialId - Remove material from machine
// ============================================================================
router.delete('/:id/materials/:materialId', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(machineMaterials)
      .where(
        and(
          eq(machineMaterials.machineId, req.params.id),
          eq(machineMaterials.materialId, req.params.materialId)
        )
      )
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Machine material not found' });
    }

    res.json({ message: 'Material removed from machine' });
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/machines/:id/working-hours - Set working hours for specific date
// ============================================================================
router.post('/:id/working-hours', async (req, res, next) => {
  try {
    const data = setWorkingHoursSchema.parse(req.body);

    const [workingHour] = await db.insert(machineWorkingHours).values({
      machineId: req.params.id,
      date: new Date(data.date),
      workStart: data.workStart,
      workEnd: data.workEnd,
      isOvertime: data.isOvertime || false,
      notes: data.notes,
    }).returning();

    res.status(201).json(workingHour);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PUT /api/machines/:id/current-schedule - Update current working hours globally
// ============================================================================
router.put('/:id/current-schedule', async (req, res, next) => {
  try {
    const schema = z.object({
      workStart: z.string().regex(/^\d{2}:\d{2}$/),
      workEnd: z.string().regex(/^\d{2}:\d{2}$/),
      effectiveFrom: z.string().datetime().optional(),
    });

    const data = schema.parse(req.body);

    const [updated] = await db
      .update(machines)
      .set({
        currentWorkStart: data.workStart,
        currentWorkEnd: data.workEnd,
        currentScheduleFrom: data.effectiveFrom ? new Date(data.effectiveFrom) : new Date(),
      })
      .where(eq(machines.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Machine not found' });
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
// POST /api/machines/:id/maintenance - Add maintenance period
// ============================================================================
router.post('/:id/maintenance', async (req, res, next) => {
  try {
    const data = setMaintenanceSchema.parse(req.body);

    const [maintenance] = await db.insert(machineMaintenance).values({
      machineId: req.params.id,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
      reason: data.reason,
    }).returning();

    res.status(201).json(maintenance);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// GET /api/machines/:id/maintenance - Get maintenance periods
// ============================================================================
router.get('/:id/maintenance', async (req, res, next) => {
  try {
    const maintenancePeriods = await db.query.machineMaintenance.findMany({
      where: and(
        eq(machineMaintenance.machineId, req.params.id),
        eq(machineMaintenance.isActive, true)
      ),
      orderBy: (machineMaintenance, { desc }) => [desc(machineMaintenance.startDate)],
    });

    res.json(maintenancePeriods);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// DELETE /api/machines/:id/maintenance/:maintenanceId - End maintenance
// ============================================================================
router.delete('/:id/maintenance/:maintenanceId', async (req, res, next) => {
  try {
    const [ended] = await db
      .update(machineMaintenance)
      .set({ isActive: false })
      .where(
        and(
          eq(machineMaintenance.id, req.params.maintenanceId),
          eq(machineMaintenance.machineId, req.params.id)
        )
      )
      .returning();

    if (!ended) {
      return res.status(404).json({ error: 'Maintenance period not found' });
    }

    res.json({ message: 'Maintenance ended', id: ended.id });
  } catch (error) {
    next(error);
  }
});

export default router;