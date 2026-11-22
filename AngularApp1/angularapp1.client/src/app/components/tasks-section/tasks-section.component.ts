import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TodoTask } from '../../models/app.models';

@Component({
  selector: 'app-tasks-section',
  standalone: false,
  templateUrl: './tasks-section.component.html',
})
export class TasksSectionComponent {
  @Input() tasks: TodoTask[] = [];
  @Output() saveTask = new EventEmitter<Partial<TodoTask>>();
  @Output() toggleTask = new EventEmitter<number>();
  @Output() deleteTask = new EventEmitter<number>();

  modalOpen = false;
  editingTask: TodoTask | null = null;

  openCreateModal(): void {
    this.editingTask = null;
    this.modalOpen = true;
  }

  openEditModal(task: TodoTask): void {
    this.editingTask = task;
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
    this.editingTask = null;
  }

  onSave(taskData: Partial<TodoTask>): void {
    this.saveTask.emit(taskData);
    this.closeModal();
  }

  onDeleteFromModal(id: number): void {
    this.deleteTask.emit(id);
    this.closeModal();
  }

  confirmDelete(id: number): void {
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
      this.deleteTask.emit(id);
    }
  }

  formatTaskDate(dueDate: string): string {
    if (!dueDate) return '—';
    const [y, m, d] = dueDate.slice(0, 10).split('-');
    return `${d}.${m}.${y}`;
  }
}
