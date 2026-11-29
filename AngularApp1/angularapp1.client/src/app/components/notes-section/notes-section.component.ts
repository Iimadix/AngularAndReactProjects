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

  searchQuery = '';
  selectedCategory = '';

  constructor(
    private api: ApiService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.loadNotes();
  }

  private stripHtml(html: string): string {
    if (!html) return '';
    const div = document.createElement('div');
    div.innerHTML = html;
    return (div.textContent || div.innerText || '').trim();
  }

  get baseList(): Note[] {
    if (!this.isViewingTrash) {
      return [...this.notes]
        .filter((n) => !n.isDeleted)
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
    }
    return [...this.trashNotes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  get categories(): string[] {
    const set = new Set<string>();
    this.baseList.forEach((n) => {
      if (n.category && n.category.trim()) {
        set.add(n.category.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }

  get visibleNotes(): Note[] {
    const q = this.searchQuery.trim().toLowerCase();
    return this.baseList.filter((n) => {
      if (this.selectedCategory && (n.category || '').trim() !== this.selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inTitle = (n.title || '').toLowerCase().includes(q);
      const inCategory = (n.category || '').toLowerCase().includes(q);
      const inText = this.stripHtml(n.content).toLowerCase().includes(q);
      return inTitle || inCategory || inText;
    });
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
    this.selectedCategory = '';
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

  emptyTrash(): void {
    if (!confirm('Удалить все заметки из корзины навсегда? Это действие необратимо.')) return;
    this.api.emptyTrash().subscribe({
      next: () => this.loadTrash(),
      error: () => alert('Не удалось очистить корзину'),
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
