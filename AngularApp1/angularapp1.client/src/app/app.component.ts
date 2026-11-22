import { Component, OnInit } from '@angular/core';
import { TodoTask } from './models/app.models';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: false,
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  activeTab: 'notes' | 'tasks' | 'calendar' = 'notes';
  tasks: TodoTask[] = [];

  constructor(private api: ApiService) { }

  ngOnInit(): void {
    this.loadTasks();
  }

  switchTab(tab: 'notes' | 'tasks' | 'calendar'): void {
    this.activeTab = tab;
    if (tab === 'tasks' || tab === 'calendar') {
      this.loadTasks();
    }
  }

  loadTasks(): void {
    this.api.getTasks().subscribe({
      next: (data) => (this.tasks = data),
      error: (err) => console.error('Ошибка загрузки задач:', err),
    });
  }

  handleSaveTask(taskData: Partial<TodoTask>): void {
    const req$ =
      taskData.id && taskData.id > 0
        ? this.api.updateTask(taskData.id, taskData)
        : this.api.createTask(taskData);

    req$.subscribe({
      next: () => this.loadTasks(),
      error: () => alert('Ошибка сохранения задачи'),
    });
  }

  handleToggleTask(id: number): void {
    this.api.toggleTask(id).subscribe(() => this.loadTasks());
  }

  handleDeleteTask(id: number): void {
    this.api.deleteTask(id).subscribe(() => this.loadTasks());
  }
}
