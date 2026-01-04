import { pgTable, uuid, varchar, integer, timestamp, boolean, decimal, text, pgEnum, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================================
// ENUMS
// ============================================================================

export const machineTypeEnum = pgEnum('machine_type', ['PRINTER', 'CUTTER', 'PRECUT', 'OTHER']);
export const materialTypeEnum = pgEnum('material_type', ['SHEET', 'ROLL', 'VINYL', 'PLASTIC', 'OTHER']);
export const taskStatusEnum = pgEnum('task_status', ['PENDING', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'STOPPED']);
export const processTypeEnum = pgEnum('process_type', ['PRINT', 'CUT', 'PRECUT']);

// ============================================================================
// CORE ENTITIES
// ============================================================================

export const customers = pgTable('customers', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  customerId: uuid('customer_id').references(() => customers.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  quantity: integer('quantity').notNull(), // Total displays to manufacture
  deadline: timestamp('deadline'),
  status: varchar('status', { length: 50 }).default('ACTIVE'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('project_customer_idx').on(table.customerId),
]);

export const productionSheets = pgTable('production_sheets', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id').references(() => projects.id, { onDelete: 'cascade' }).notNull(),
  sheetNumber: varchar('sheet_number', { length: 50 }).notNull(), // e.g., "PS-001"
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('production_sheet_project_idx').on(table.projectId),
]);

// ============================================================================
// MATERIALS
// ============================================================================

export const materials = pgTable('materials', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(), // e.g., "EB500"
  type: materialTypeEnum('type').notNull(),
  width: integer('width').notNull(), // in mm
  height: integer('height').notNull(), // in mm
  description: text('description'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ============================================================================
// MACHINES
// ============================================================================

export const machines = pgTable('machines', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: machineTypeEnum('type').notNull(),

  // Base working hours (can be overridden)
  baseWorkStart: varchar('base_work_start', { length: 5 }).notNull(), // e.g., "06:00"
  baseWorkEnd: varchar('base_work_end', { length: 5 }).notNull(), // e.g., "14:00"

  // Current working hours (can be updated globally from a date)
  currentWorkStart: varchar('current_work_start', { length: 5 }).notNull(),
  currentWorkEnd: varchar('current_work_end', { length: 5 }).notNull(),
  currentScheduleFrom: timestamp('current_schedule_from'), // When current hours became active

  isActive: boolean('is_active').default(true),
  color: varchar('color', { length: 7 }).default('#3b82f6'), // For timeline display
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Machine can handle multiple materials with different normas
export const machineMaterials = pgTable('machine_materials', {
  id: uuid('id').defaultRandom().primaryKey(),
  machineId: uuid('machine_id').references(() => machines.id, { onDelete: 'cascade' }).notNull(),
  materialId: uuid('material_id').references(() => materials.id, { onDelete: 'cascade' }).notNull(),

  // Norma: quantity per hour
  quantityPerHour: decimal('quantity_per_hour', { precision: 10, scale: 2 }).notNull(),

  // For special machines like SEYPA precut
  quantityPerSheet: integer('quantity_per_sheet'), // e.g., cuts per sheet
  batchSize: integer('batch_size'), // How many sheets can be processed together

  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('machine_material_machine_idx').on(table.machineId),
  index('machine_material_material_idx').on(table.materialId),
]);

// Working hour overrides for specific dates
export const machineWorkingHours = pgTable('machine_working_hours', {
  id: uuid('id').defaultRandom().primaryKey(),
  machineId: uuid('machine_id').references(() => machines.id, { onDelete: 'cascade' }).notNull(),
  date: timestamp('date').notNull(),
  workStart: varchar('work_start', { length: 5 }).notNull(), // e.g., "06:00"
  workEnd: varchar('work_end', { length: 5 }).notNull(), // e.g., "22:00" for overtime
  isOvertime: boolean('is_overtime').default(false),
  notes: text('notes'),
}, (table) => [
  index('machine_working_hours_machine_idx').on(table.machineId),
  index('machine_working_hours_date_idx').on(table.date),
]);

// Machine maintenance/downtime periods
export const machineMaintenance = pgTable('machine_maintenance', {
  id: uuid('id').defaultRandom().primaryKey(),
  machineId: uuid('machine_id').references(() => machines.id, { onDelete: 'cascade' }).notNull(),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date').notNull(),
  reason: text('reason'),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('machine_maintenance_machine_idx').on(table.machineId),
  index('machine_maintenance_date_idx').on(table.startDate, table.endDate),
]);

// ============================================================================
// MONTIRS (Tasks)
// ============================================================================

export const montirs = pgTable('montirs', {
  id: uuid('id').defaultRandom().primaryKey(),
  productionSheetId: uuid('production_sheet_id').references(() => productionSheets.id, { onDelete: 'cascade' }).notNull(),
  materialId: uuid('material_id').references(() => materials.id).notNull(),

  code: varchar('code', { length: 100 }).notNull(), // e.g., "PO_001"
  name: varchar('name', { length: 255 }).notNull(),

  // Montir details
  quantity: integer('quantity').notNull(), // Total pieces to produce
  sheetsRequired: integer('sheets_required'), // For material calculation

  // Precut settings
  isPrecut: boolean('is_precut').default(false),
  precutParentId: uuid('precut_parent_id').references((): any => montirs.id), // If this is auto-generated precut

  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('montir_production_sheet_idx').on(table.productionSheetId),
  index('montir_precut_parent_idx').on(table.precutParentId),
]);

// ============================================================================
// MONTIR TASKS (Print, Cut, Precut operations)
// ============================================================================

export const montirTasks = pgTable('montir_tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  montirId: uuid('montir_id').references(() => montirs.id, { onDelete: 'cascade' }).notNull(),
  processType: processTypeEnum('process_type').notNull(), // PRINT, CUT, PRECUT

  // Task specifications
  quantity: integer('quantity').notNull(), // Sheets to print, hits to cut, etc.
  quantityUnit: varchar('quantity_unit', { length: 50 }).notNull(), // 'sheets', 'hits', 'cuts'

  // Calculated duration based on machine norma (in hours)
  estimatedDuration: decimal('estimated_duration', { precision: 10, scale: 2 }),

  // Scheduling info
  machineId: uuid('machine_id').references(() => machines.id),
  scheduledStart: timestamp('scheduled_start'),
  scheduledEnd: timestamp('scheduled_end'),
  queuePosition: integer('queue_position'), // Position in queue if not scheduled

  // Execution tracking
  status: taskStatusEnum('status').default('PENDING').notNull(),
  actualStart: timestamp('actual_start'),
  actualEnd: timestamp('actual_end'),
  progress: integer('progress').default(0), // 0-100

  // If stopped
  stoppedAt: timestamp('stopped_at'),
  stoppedReason: text('stopped_reason'),

  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('montir_task_montir_idx').on(table.montirId),
  index('montir_task_machine_idx').on(table.machineId),
  index('montir_task_schedule_idx').on(table.scheduledStart, table.scheduledEnd),
  index('montir_task_status_idx').on(table.status),
]);

// ============================================================================
// RELATIONS
// ============================================================================

export const customersRelations = relations(customers, ({ many }) => ({
  projects: many(projects),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  customer: one(customers, {
    fields: [projects.customerId],
    references: [customers.id],
  }),
  productionSheets: many(productionSheets),
}));

export const productionSheetsRelations = relations(productionSheets, ({ one, many }) => ({
  project: one(projects, {
    fields: [productionSheets.projectId],
    references: [projects.id],
  }),
  montirs: many(montirs),
}));

export const montirsRelations = relations(montirs, ({ one, many }) => ({
  productionSheet: one(productionSheets, {
    fields: [montirs.productionSheetId],
    references: [productionSheets.id],
  }),
  material: one(materials, {
    fields: [montirs.materialId],
    references: [materials.id],
  }),
  precutParent: one(montirs, {
    fields: [montirs.precutParentId],
    references: [montirs.id],
  }),
  tasks: many(montirTasks),
}));

export const machinesRelations = relations(machines, ({ many }) => ({
  materials: many(machineMaterials),
  workingHours: many(machineWorkingHours),
  maintenance: many(machineMaintenance),
  tasks: many(montirTasks),
}));

export const montirTasksRelations = relations(montirTasks, ({ one }) => ({
  montir: one(montirs, {
    fields: [montirTasks.montirId],
    references: [montirs.id],
  }),
  machine: one(machines, {
    fields: [montirTasks.machineId],
    references: [machines.id],
  }),
}));