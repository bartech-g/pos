import { Router } from 'express';
import { db, customers, projects, productionSheets } from '../db/index.js';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// Validation schemas
const projectStatusEnum = z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);

const createCustomerSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.email().optional(),
  phone: z.string().max(50).optional(),
});

const createProjectSchema = z.object({
  customerId: z.string().uuid(),
  name: z.string().min(1).max(255),
  quantity: z.number().int().positive(),
  deadline: z.iso.date().optional(),
  notes: z.string().optional(),
});

const updateProjectSchema = createProjectSchema.partial().omit({ customerId: true });

const createProductionSheetSchema = z.object({
  projectId: z.uuid(),
  sheetNumber: z.string().min(1).max(50),
  notes: z.string().optional(),
});

const projectQueryParamsSchema = z.object({
  status: projectStatusEnum.optional(),
});

// ============================================================================
// CUSTOMERS
// ============================================================================

router.get('/customers', async (req, res, next) => {
  try {
    const allCustomers = await db.query.customers.findMany({
      orderBy: (customers, { asc }) => [asc(customers.name)],
    });
    res.json(allCustomers);
  } catch (error) {
    next(error);
  }
});

router.post('/customers', async (req, res, next) => {
  try {
    const data = createCustomerSchema.parse(req.body);
    const [customer] = await db.insert(customers).values(data).returning();
    res.status(201).json(customer);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PROJECTS
// ============================================================================

// GET /api/projects - List all projects
router.get('/', async (req, res, next) => {
  try {
    const validatedQuery = projectQueryParamsSchema.safeParse(req.query);

    let allProjects;

    if (validatedQuery.success && validatedQuery.data.status) {
      allProjects = await db.query.projects.findMany({
        where: eq(projects.status, validatedQuery.data.status),
        with: {
          customer: true,
          productionSheets: {
            with: {
              montirs: true,
            },
          },
        },
        orderBy: (projects, { desc }) => [desc(projects.createdAt)],
      });
    } else {
      allProjects = await db.query.projects.findMany({
        with: {
          customer: true,
          productionSheets: {
            with: {
              montirs: true,
            },
          },
        },
        orderBy: (projects, { desc }) => [desc(projects.createdAt)],
      });
    }

    res.json(allProjects);
  } catch (error) {
    next(error);
  }
});

// GET /api/projects/:id - Get single project
router.get('/:id', async (req, res, next) => {
  try {
    const project = await db.query.projects.findFirst({
      where: eq(projects.id, req.params.id),
      with: {
        customer: true,
        productionSheets: {
          with: {
            montirs: {
              with: {
                material: true,
                tasks: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects - Create new project
router.post('/', async (req, res, next) => {
  try {
    const data = createProjectSchema.parse(req.body);

    const [project] = await db.insert(projects).values({
      ...data,
      deadline: data.deadline ? new Date(data.deadline) : null,
    }).returning();

    res.status(201).json(project);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// PATCH /api/projects/:id - Update project
router.patch('/:id', async (req, res, next) => {
  try {
    const data = updateProjectSchema.parse(req.body);

    const updateData: any = { ...data };
    if (data.deadline) {
      updateData.deadline = new Date(data.deadline);
    }
    updateData.updatedAt = new Date();

    const [updated] = await db
      .update(projects)
      .set(updateData)
      .where(eq(projects.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(updated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// DELETE /api/projects/:id - Delete project (cascade deletes production sheets and montirs)
router.delete('/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(projects)
      .where(eq(projects.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// PRODUCTION SHEETS
// ============================================================================

// GET /api/projects/:projectId/production-sheets - List production sheets for project
router.get('/:projectId/production-sheets', async (req, res, next) => {
  try {
    const sheets = await db.query.productionSheets.findMany({
      where: eq(productionSheets.projectId, req.params.projectId),
      with: {
        montirs: {
          with: {
            material: true,
            tasks: true,
          },
        },
      },
      orderBy: (productionSheets, { asc }) => [asc(productionSheets.createdAt)],
    });

    res.json(sheets);
  } catch (error) {
    next(error);
  }
});

// POST /api/projects/production-sheets - Create production sheet
router.post('/production-sheets', async (req, res, next) => {
  try {
    const data = createProductionSheetSchema.parse(req.body);

    const [sheet] = await db.insert(productionSheets).values(data).returning();

    res.status(201).json(sheet);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// GET /api/projects/production-sheets/:id - Get single production sheet
router.get('/production-sheets/:id', async (req, res, next) => {
  try {
    const sheet = await db.query.productionSheets.findFirst({
      where: eq(productionSheets.id, req.params.id),
      with: {
        project: {
          with: {
            customer: true,
          },
        },
        montirs: {
          with: {
            material: true,
            tasks: true,
          },
        },
      },
    });

    if (!sheet) {
      return res.status(404).json({ error: 'Production sheet not found' });
    }

    res.json(sheet);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/projects/production-sheets/:id - Delete production sheet
router.delete('/production-sheets/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .delete(productionSheets)
      .where(eq(productionSheets.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Production sheet not found' });
    }

    res.json({ message: 'Production sheet deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

export default router;