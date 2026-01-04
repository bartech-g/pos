import { Router } from 'express';
import { db, montirs, montirTasks } from '../db/index.js';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// Validation schemas
const processTypeEnum = z.enum(['PRINT', 'CUT', 'PRECUT']);

const createMontirSchema = z.object({
  productionSheetId: z.uuid("Invalid production sheet ID format"),
  materialId: z.uuid("Invalid material ID format"),
  code: z.string().min(1).max(100),
  name: z.string().min(1).max(255),
  quantity: z.number().int().positive(),
  sheetsRequired: z.number().int().positive().optional(),
  isPrecut: z.boolean().optional(),
  notes: z.string().optional(),
  // Tasks to create with this montir
  tasks: z.array(z.object({
    processType: processTypeEnum,
    quantity: z.number().int().positive(),
    quantityUnit: z.string().min(1).max(50),
  })).optional(),
});

const updateMontirSchema = createMontirSchema.partial().omit({
  productionSheetId: true,
  tasks: true,
});

const montirQueryParamsSchema = z.object({
  productionSheetId: z.string().optional(),
});

// ============================================================================
// GET /api/montirs - List all montirs (with optional filters)
// ============================================================================
router.get('/', async (req, res, next) => {
  try {
    const validatedQuery = montirQueryParamsSchema.safeParse(req.query);

    let allMontirs;

    if (validatedQuery.success && validatedQuery.data.productionSheetId) {
      allMontirs = await db.query.montirs.findMany({
        where: eq(montirs.productionSheetId, validatedQuery.data.productionSheetId),
        with: {
          material: true,
          tasks: true,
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
        orderBy: (montirs, { asc }) => [asc(montirs.code)],
      });
    } else {
      allMontirs = await db.query.montirs.findMany({
        with: {
          material: true,
          tasks: true,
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
        orderBy: (montirs, { desc }) => [desc(montirs.createdAt)],
      });
    }

    res.json(allMontirs);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/montirs/:id - Get single montir
// ============================================================================
router.get('/:id', async (req, res, next) => {
  try {
    const montir = await db.query.montirs.findFirst({
      where: eq(montirs.id, req.params.id),
      with: {
        material: true,
        tasks: {
          with: {
            machine: true,
          },
        },
        productionSheet: {
          with: {
            project: {
              with: {
                customer: true,
              },
            },
          },
        },
        precutParent: true,
      },
    });

    if (!montir) {
      return res.status(404).json({ error: 'Montir not found' });
    }

    res.json(montir);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/montirs - Create new montir (with tasks)
// ============================================================================
router.post('/', async (req, res, next) => {
  try {
    const data = createMontirSchema.parse(req.body);

    // Create montir
    const [montir] = await db.insert(montirs).values({
      productionSheetId: data.productionSheetId,
      materialId: data.materialId,
      code: data.code,
      name: data.name,
      quantity: data.quantity,
      sheetsRequired: data.sheetsRequired,
      isPrecut: data.isPrecut || false,
      notes: data.notes,
    }).returning();

    // Create tasks if provided
    if (data.tasks && data.tasks.length > 0) {
      const tasksToCreate = data.tasks.map((task, index) => ({
        montirId: montir.id,
        processType: task.processType,
        quantity: task.quantity,
        quantityUnit: task.quantityUnit,
        queuePosition: index,
        status: 'PENDING' as const,
      }));

      await db.insert(montirTasks).values(tasksToCreate);
    }

    // If isPrecut, auto-generate SEYPA precut montir
    if (data.isPrecut) {
      const [precutMontir] = await db.insert(montirs).values({
        productionSheetId: data.productionSheetId,
        materialId: data.materialId,
        code: `SEYPA_${data.code}`,
        name: `${data.name} (Precut)`,
        quantity: data.quantity,
        sheetsRequired: data.sheetsRequired,
        isPrecut: false,
        precutParentId: montir.id,
        notes: 'Auto-generated precut montir',
      }).returning();

      // Create PRECUT task for the precut montir
      await db.insert(montirTasks).values({
        montirId: precutMontir.id,
        processType: 'PRECUT',
        quantity: data.quantity,
        quantityUnit: 'sheets',
        queuePosition: 0,
        status: 'PENDING',
      });
    }

    // Fetch the complete montir with tasks
    const completeMontir = await db.query.montirs.findFirst({
      where: eq(montirs.id, montir.id),
      with: {
        material: true,
        tasks: true,
      },
    });

    res.status(201).json(completeMontir);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PATCH /api/montirs/:id - Update montir
// ============================================================================
router.patch('/:id', async (req, res, next) => {
  try {
    const data = updateMontirSchema.parse(req.body);

    const [updated] = await db
      .update(montirs)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(montirs.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Montir not found' });
    }

    // Fetch complete montir
    const completeMontir = await db.query.montirs.findFirst({
      where: eq(montirs.id, updated.id),
      with: {
        material: true,
        tasks: true,
      },
    });

    res.json(completeMontir);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// DELETE /api/montirs/:id - Delete montir (cascade deletes tasks)
// ============================================================================
router.delete('/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(montirs)
      .where(eq(montirs.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Montir not found' });
    }

    res.json({ message: 'Montir deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

export default router;