import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Note } from '../../models/app.models';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-notes-section',
  standalone: false,
  templateUrl: './notes-section.component.html',
})
export class NotesSectionComponent implements OnInit {
  notes: Note[] = [];
  trashNotes: Note[] = [];
  isViewingTrash = false;
  modalOpen = false;
  editingNote: Note | null = null;

  constructor(
    private api: ApiService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.loadNotes();
  }

  trustHtml(html: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(html || '');
  }

  formatDate(iso: string): string {
    if (!iso) return '';
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  toggleTrashView(): void {
    this.isViewingTrash = !this.isViewingTrash;
    if (this.isViewingTrash) {
      this.loadTrash();
    } else {
      this.loadNotes();
    }
  }

  loadNotes(): void {
    this.api.getNotes().subscribe({
      next: (data) => (this.notes = data),
      error: (err) => console.error('Ошибка загрузки заметок:', err),
    });
  }

  loadTrash(): void {
    this.api.getTrashNotes().subscribe({
      next: (data) => (this.trashNotes = data),
      error: (err) => console.error('Ошибка загрузки корзины:', err),
    });
  }

  openCreateModal(): void {
    this.editingNote = null;
    this.modalOpen = true;
  }

  openEditModal(note: Note): void {
    this.editingNote = note;
    this.modalOpen = true;
  }

  closeModal(): void {
    this.modalOpen = false;
    this.editingNote = null;
  }

  handleSave(payload: { id: number | null; formData: FormData }): void {
    const req$ =
      payload.id !== null
        ? this.api.updateNote(payload.id, payload.formData)
        : this.api.createNote(payload.formData);

    req$.subscribe({
      next: () => {
        this.closeModal();
        this.loadNotes();
      },
      error: () => alert('Ошибка при сохранении заметки'),
    });
  }

  togglePin(id: number, event: Event): void {
    event.stopPropagation();
    this.api.togglePin(id).subscribe(() => this.loadNotes());
  }

  softDelete(id: number, event: Event): void {
    event.stopPropagation();
    if (!confirm('Вы уверены, что хотите перенести эту заметку в корзину?')) return;
    this.api.softDeleteNote(id).subscribe(() => this.loadNotes());
  }

  restore(id: number): void {
    this.api.restoreNote(id).subscribe(() => this.loadTrash());
  }

  permanentDelete(id: number): void {
    if (!confirm('Удалить заметку навсегда? Это действие необратимо.')) return;
    this.api.permanentDeleteNote(id).subscribe(() => this.loadTrash());
  }
}
