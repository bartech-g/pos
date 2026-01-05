import { ref, computed } from 'vue';
import type { MontirTask, Machine } from '@/types';

export interface DragDropState {
  draggedTask: MontirTask | null;
  isDragging: boolean;
  dragOverMachineId: string | null;
}

export function useDragDrop() {
  const state = ref<DragDropState>({
    draggedTask: null,
    isDragging: false,
    dragOverMachineId: null,
  });

  const draggedTask = computed(() => state.value.draggedTask);
  const isDragging = computed(() => state.value.isDragging);
  const dragOverMachineId = computed(() => state.value.dragOverMachineId);

  /**
   * Start dragging a task
   */
  function startDrag(task: MontirTask, event?: DragEvent) {
    state.value.draggedTask = task;
    state.value.isDragging = true;

    if (event?.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('application/json', JSON.stringify(task));

      // Create ghost element
      const ghostElement = document.createElement('div');
      ghostElement.textContent = task.montir?.code || 'Task';
      ghostElement.className = 'opacity-0';
      document.body.appendChild(ghostElement);
      event.dataTransfer.setDragImage(ghostElement, 0, 0);

      setTimeout(() => document.body.removeChild(ghostElement), 0);
    }
  }

  /**
   * End dragging
   */
  function endDrag() {
    state.value.draggedTask = null;
    state.value.isDragging = false;
    state.value.dragOverMachineId = null;
  }

  /**
   * Set machine being dragged over
   */
  function setDragOverMachine(machineId: string | null) {
    state.value.dragOverMachineId = machineId;
  }

  /**
   * Check if task can be dropped on machine (material compatibility)
   */
  function canDropOnMachine(task: MontirTask, machine: Machine): boolean {
    const taskMaterialId = task.montir?.materialId;
    if (!taskMaterialId) return false;

    const machineMaterials = machine.materials?.map((m) => m.materialId) || [];
    return machineMaterials.includes(taskMaterialId);
  }

  /**
   * Check if a task is currently being dragged
   */
  function isTaskDragging(taskId: string): boolean {
    return state.value.draggedTask?.id === taskId;
  }

  /**
   * Check if a specific machine is valid drop target
   */
  function isValidDropTarget(machineId: string, machine: Machine): boolean {
    if (!state.value.draggedTask) return false;
    if (state.value.dragOverMachineId !== machineId) return false;
    return canDropOnMachine(state.value.draggedTask, machine);
  }

  /**
   * Reset drag state (useful for cleanup)
   */
  function reset() {
    state.value = {
      draggedTask: null,
      isDragging: false,
      dragOverMachineId: null,
    };
  }

  return {
    draggedTask,
    isDragging,
    dragOverMachineId,
    startDrag,
    endDrag,
    setDragOverMachine,
    canDropOnMachine,
    isTaskDragging,
    isValidDropTarget,
    reset,
  };
}
