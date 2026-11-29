import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, retry } from 'rxjs';
import { Note, TodoTask } from '../models/app.models';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  constructor(private http: HttpClient) { }

  // === ЗАМЕТКИ ===
  getNotes(): Observable<Note[]> {
    return this.http.get<Note[]>('/api/notes').pipe(
      retry({ count: 15, delay: 1000 })
    );
  }

  getTrashNotes(): Observable<Note[]> {
    return this.http.get<Note[]>('/api/notes/trash').pipe(
      retry({ count: 15, delay: 1000 })
    );
  }

  emptyTrash(): Observable<void> {
    return this.http.delete<void>('/api/notes/trash');
  }

  createNote(formData: FormData): Observable<Note> {
    return this.http.post<Note>('/api/notes', formData);
  }

  updateNote(id: number, formData: FormData): Observable<Note> {
    return this.http.put<Note>(`/api/notes/${id}`, formData);
  }

  togglePin(id: number): Observable<Note> {
    return this.http.patch<Note>(`/api/notes/${id}/pin`, {});
  }

  softDeleteNote(id: number): Observable<void> {
    return this.http.delete<void>(`/api/notes/${id}`);
  }

  restoreNote(id: number): Observable<void> {
    return this.http.patch<void>(`/api/notes/${id}/restore`, {});
  }

  permanentDeleteNote(id: number): Observable<void> {
    return this.http.delete<void>(`/api/notes/${id}/permanent`);
  }

  uploadImage(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>('/api/upload/image', formData);
  }

  // === ЗАДАЧИ ===
  getTasks(): Observable<TodoTask[]> {
    return this.http.get<TodoTask[]>('/api/tasks').pipe(
      retry({ count: 15, delay: 1000 })
    );
  }

  createTask(task: Partial<TodoTask>): Observable<TodoTask> {
    return this.http.post<TodoTask>('/api/tasks', task);
  }

  updateTask(id: number, task: Partial<TodoTask>): Observable<TodoTask> {
    return this.http.put<TodoTask>(`/api/tasks/${id}`, task);
  }

  toggleTask(id: number): Observable<TodoTask> {
    return this.http.patch<TodoTask>(`/api/tasks/${id}/toggle`, {});
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`/api/tasks/${id}`);
  }
}
