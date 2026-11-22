import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TodoTask } from '../../models/app.models';

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Component({
  selector: 'app-task-modal',
  standalone: false,
  templateUrl: './task-modal.component.html',
})
export class TaskModalComponent implements OnInit {
  @Input() task: TodoTask | null = null;
  @Input() initialDate: string | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Partial<TodoTask>>();
  @Output() delete = new EventEmitter<number>();

  title = '';
  description = '';
  dueDate = '';
  priority = '1';
  error = '';
  todayStr = toLocalDateString(new Date());

  ngOnInit(): void {
    if (this.task) {
      this.title = this.task.title;
      this.description = this.task.description || '';
      this.dueDate = this.task.dueDate ? this.task.dueDate.slice(0, 10) : this.todayStr;
      this.priority = String(this.task.priority);
    } else if (this.initialDate) {
      this.dueDate = this.initialDate;
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      this.dueDate = toLocalDateString(tomorrow);
    }
  }

  submit(): void {
    if (!this.title.trim()) {
      this.error = 'Укажите заголовок!';
      return;
    }

    if (!this.dueDate) {
      this.error = 'Укажите срок выполнения!';
      return;
    }

    const isDateChanged = !this.task || this.task.dueDate.slice(0, 10) !== this.dueDate;
    if (isDateChanged && this.dueDate < this.todayStr) {
      this.error = 'Нельзя поставить задачу в прошлое! Выберите сегодняшнюю или будущую дату.';
      return;
    }

    this.save.emit({
      id: this.task ? this.task.id : 0,
      title: this.title.trim(),
      description: this.description.trim(),
      dueDate: this.dueDate,
      priority: parseInt(this.priority, 10),
      isCompleted: this.task ? this.task.isCompleted : false,
    });
  }

  confirmDelete(): void {
    if (!this.task) return;
    if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
      this.delete.emit(this.task.id);
    }
  }
}
