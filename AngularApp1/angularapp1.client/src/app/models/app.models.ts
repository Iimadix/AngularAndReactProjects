export interface NoteAttachment {
  id: number;
  noteId: number;
  fileName: string;
  filePath: string;
  uploadedAt: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  isPinned: boolean;
  category?: string | null;
  isDeleted: boolean;
  attachments: NoteAttachment[];
}

export interface TodoTask {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  dueDate: string;
  priority: number;
  createdAt?: string;
}
