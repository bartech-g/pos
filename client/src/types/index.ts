// Enums
export type MachineType = 'PRINTER' | 'CUTTER' | 'PRECUT' | 'OTHER';
export type MaterialType = 'SHEET' | 'ROLL' | 'VINYL' | 'PLASTIC' | 'OTHER';
export type TaskStatus = 'PENDING' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'STOPPED';
export type ProcessType = 'PRINT' | 'CUT' | 'PRECUT';

// Machine related types
export interface Machine {
  id: string;
  name: string;
  type: MachineType;
  baseWorkStart: string;
  baseWorkEnd: string;
  currentWorkStart: string;
  currentWorkEnd: string;
  currentScheduleFrom: string | null;
  isActive: boolean;
  color: string;
  createdAt: string;
  materials?: MachineMaterial[];
  workingHours?: MachineWorkingHours[];
  maintenance?: MachineMaintenance[];
}

export interface MachineMaterial {
  id: string;
  machineId: string;
  materialId: string;
  createdAt: string;
  material?: Material;
}

export interface MachineWorkingHours {
  id: string;
  machineId: string;
  date: string;
  workStart: string;
  workEnd: string;
  isWorking: boolean;
  notes: string | null;
  createdAt: string;
}

export interface MachineMaintenance {
  id: string;
  machineId: string;
  scheduledStart: string;
  scheduledEnd: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
}

export interface CreateMachineDto {
  name: string;
  type: MachineType;
  baseWorkStart: string;
  baseWorkEnd: string;
  color?: string;
  isActive?: boolean;
}

export interface UpdateMachineDto {
  name?: string;
  type?: MachineType;
  baseWorkStart?: string;
  baseWorkEnd?: string;
  color?: string;
  isActive?: boolean;
}

export interface AddMachineMaterialDto {
  materialId: string;
}

export interface AddWorkingHoursDto {
  date: string;
  workStart: string;
  workEnd: string;
  isWorking: boolean;
  notes?: string;
}

export interface UpdateCurrentScheduleDto {
  currentWorkStart: string;
  currentWorkEnd: string;
  currentScheduleFrom: string;
}

export interface AddMaintenanceDto {
  scheduledStart: string;
  scheduledEnd: string;
  description: string;
}

// Material related types
export interface Material {
  id: string;
  name: string;
  type: MaterialType;
  width: number;
  height: number;
  description: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CreateMaterialDto {
  name: string;
  type: MaterialType;
  width: number;
  height: number;
  description?: string;
  isActive?: boolean;
}

export interface UpdateMaterialDto {
  name?: string;
  type?: MaterialType;
  width?: number;
  height?: number;
  description?: string;
  isActive?: boolean;
}

// Project related types
export interface Customer {
  id: string;
  name: string;
  code: string | null;
  contactPerson: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Project {
  id: string;
  customerId: string;
  name: string;
  quantity: number;
  deadline: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: Customer;
  productionSheets?: ProductionSheet[];
}

export interface ProductionSheet {
  id: string;
  projectId: string;
  sheetNumber: string;
  description: string | null;
  estimatedDuration: string | null;
  createdAt: string;
  updatedAt: string;
  project?: Project;
  montirs?: Montir[];
}

export interface CreateProjectDto {
  customerId: string;
  name: string;
  quantity: number;
  deadline?: string;
  status?: string;
  notes?: string;
}

export interface UpdateProjectDto {
  customerId?: string;
  name?: string;
  quantity?: number;
  deadline?: string;
  status?: string;
  notes?: string;
}

export interface CreateProductionSheetDto {
  projectId: string;
  sheetNumber: string;
  description?: string;
  estimatedDuration?: string;
}

export interface CreateCustomerDto {
  name: string;
  code?: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  isActive?: boolean;
}

// Montir related types
export interface Montir {
  id: string;
  productionSheetId: string;
  materialId: string;
  code: string;
  name: string;
  quantity: number;
  sheetsRequired: number | null;
  isPrecut: boolean;
  precutParentId: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  material?: Material;
  productionSheet?: ProductionSheet;
  tasks?: MontirTask[];
  precutChildren?: Montir[];
}

export interface CreateMontirDto {
  productionSheetId: string;
  materialId: string;
  code: string;
  name: string;
  quantity: number;
  sheetsRequired?: number;
  isPrecut?: boolean;
  precutParentId?: string;
  notes?: string;
}

export interface UpdateMontirDto {
  materialId?: string;
  code?: string;
  name?: string;
  quantity?: number;
  sheetsRequired?: number;
  isPrecut?: boolean;
  precutParentId?: string;
  notes?: string;
}

// Task related types
export interface MontirTask {
  id: string;
  montirId: string;
  processType: ProcessType;
  quantity: number;
  quantityUnit: string;
  estimatedDuration: string | null;
  machineId: string | null;
  scheduledStart: string | null;
  scheduledEnd: string | null;
  queuePosition: number | null;
  status: TaskStatus;
  actualStart: string | null;
  actualEnd: string | null;
  progress: number;
  stoppedAt: string | null;
  stoppedReason: string | null;
  createdAt: string;
  updatedAt: string;
  montir?: Montir;
  machine?: Machine;
}

export interface ScheduleTaskDto {
  machineId: string;
  scheduledStart: string;
  scheduledEnd: string;
  estimatedDuration?: string;
}

export interface UnscheduleTaskDto {
  reason?: string;
}

export interface UpdateTaskStatusDto {
  status: TaskStatus;
  progress?: number;
  stoppedReason?: string;
}

export interface UpdateTaskDto {
  processType?: ProcessType;
  quantity?: number;
  quantityUnit?: string;
  estimatedDuration?: string;
  queuePosition?: number;
}

// Timeline data structure
export interface TimelineTask {
  id: string;
  montirId: string;
  montirCode: string;
  montirName: string;
  machineId: string;
  scheduledStart: string;
  scheduledEnd: string;
  status: TaskStatus;
  progress: number;
  processType: ProcessType;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  statusCode?: number;
  error?: string;
}

// Store state types
export interface LoadingState {
  loading: boolean;
  error: string | null;
}
