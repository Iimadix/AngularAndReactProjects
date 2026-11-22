import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Note, NoteAttachment } from '../../models/app.models';

@Component({
  selector: 'app-note-modal',
  standalone: false,
  templateUrl: './note-modal.component.html',
})
export class NoteModalComponent implements OnInit {
  @Input() note: Note | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<{ id: number | null; formData: FormData }>();

  title = '';
  category = '';
  isPinned = false;
  contentHtml = '';
  plainText = '';
  existingAttachments: NoteAttachment[] = [];
  selectedFiles: File[] = [];

  ngOnInit(): void {
    if (this.note) {
      this.title = this.note.title;
      this.category = this.note.category || '';
      this.isPinned = this.note.isPinned;
      this.contentHtml = this.note.content;
      this.existingAttachments = [...(this.note.attachments || [])];
    }
  }

  onEditorChange(event: { html: string; text: string }): void {
    this.contentHtml = event.html;
    this.plainText = event.text;
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFiles = input.files ? Array.from(input.files) : [];
  }

  removeAttachment(attId: number): void {
    this.existingAttachments = this.existingAttachments.filter((a) => a.id !== attId);
  }

  submit(): void {
    if (!this.title.trim() || !this.plainText.trim()) {
      alert('Заполните заголовок и текст!');
      return;
    }

    const formData = new FormData();
    formData.append('title', this.title.trim());
    formData.append('content', this.contentHtml);
    formData.append('category', this.category.trim());
    formData.append('isPinned', String(this.isPinned));

    if (this.note) {
      this.existingAttachments.forEach((att) => {
        formData.append('keepAttachmentIds', String(att.id));
      });
    }

    this.selectedFiles.forEach((file) => {
      formData.append('attachments', file);
    });

    this.save.emit({ id: this.note ? this.note.id : null, formData });
  }
}
