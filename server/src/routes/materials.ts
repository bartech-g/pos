import { Router } from 'express';
import { db, materials } from '../db/index.js';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const router = Router();

// Validation schemas
const materialTypeEnum = z.enum(['SHEET', 'ROLL', 'VINYL', 'PLASTIC', 'OTHER']);

const createMaterialSchema = z.object({
  name: z.string().min(1).max(255),
  type: materialTypeEnum,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  description: z.string().optional(),
});

const updateMaterialSchema = createMaterialSchema.partial();

const queryParamsSchema = z.object({
  type: materialTypeEnum.optional(),
});

// ============================================================================
// GET /api/materials - List all materials
// ============================================================================
router.get('/', async (req, res, next) => {
  try {
    const validatedQuery = queryParamsSchema.safeParse(req.query);

    let allMaterials;

    if (validatedQuery.success && validatedQuery.data.type) {
      allMaterials = await db.query.materials.findMany({
        where: eq(materials.type, validatedQuery.data.type),
        orderBy: (materials, { asc }) => [asc(materials.name)],
      });
    } else {
      allMaterials = await db.query.materials.findMany({
        where: eq(materials.isActive, true),
        orderBy: (materials, { asc }) => [asc(materials.name)],
      });
    }

    res.json(allMaterials);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// GET /api/materials/:id - Get single material
// ============================================================================
router.get('/:id', async (req, res, next) => {
  try {
    const material = await db.query.materials.findFirst({
      where: eq(materials.id, req.params.id),
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json(material);
  } catch (error) {
    next(error);
  }
});

// ============================================================================
// POST /api/materials - Create new material
// ============================================================================
router.post('/', async (req, res, next) => {
  try {
    const data = createMaterialSchema.parse(req.body);

    const [newMaterial] = await db.insert(materials).values(data).returning();

    res.status(201).json(newMaterial);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.issues });
    }
    next(error);
  }
});

// ============================================================================
// PATCH /api/materials/:id - Update material
// ============================================================================
router.patch('/:id', async (req, res, next) => {
  try {
    const data = updateMaterialSchema.parse(req.body);

    const [updated] = await db
      .update(materials)
      .set(data)
      .where(eq(materials.id, req.params.id))
      .returning();

    if (!updated) {
      return res.status(404).json({ error: 'Material not found' });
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
// DELETE /api/materials/:id - Soft delete material
// ============================================================================
router.delete('/:id', async (req, res, next) => {
  try {
    const [deleted] = await db
      .update(materials)
      .set({ isActive: false })
      .where(eq(materials.id, req.params.id))
      .returning();

    if (!deleted) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json({ message: 'Material deleted', id: deleted.id });
  } catch (error) {
    next(error);
  }
});

export default router;