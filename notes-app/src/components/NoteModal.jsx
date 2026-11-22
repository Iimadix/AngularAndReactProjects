import { useState } from 'react';
import QuillEditor from './QuillEditor';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        id: Date.now() + Math.random(),
        fileName: file.name,
        filePath: reader.result,
        uploadedAt: new Date().toISOString(),
      });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function NoteModal({ note, onClose, onSave }) {
  const [title, setTitle] = useState(note ? note.title : '');
  const [category, setCategory] = useState(note?.category || '');
  const [isPinned, setIsPinned] = useState(Boolean(note?.isPinned));
  const [content, setContent] = useState(note ? note.content : '');
  const [plainText, setPlainText] = useState('');
  const [existingAttachments, setExistingAttachments] = useState(
    note?.attachments ? [...note.attachments] : []
  );
  const [newFiles, setNewFiles] = useState([]);

  const handleEditorChange = (html, text) => {
    setContent(html);
    setPlainText(text);
  };

  const handleRemoveAttachment = (attId) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attId));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !plainText.trim()) {
      alert('Заполните заголовок и текст!');
      return;
    }

    let uploaded = [];
    if (newFiles.length > 0) {
      uploaded = await Promise.all(newFiles.map(readFileAsDataUrl));
    }

    onSave({
      id: note?.id ?? null,
      title: title.trim(),
      category: category.trim(),
      isPinned,
      content,
      attachments: [...existingAttachments, ...uploaded],
    });
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      onClick={onClose}
    >
      <div
        className="modal-dialog modal-dialog-centered modal-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content shadow">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              {note ? 'Редактировать заметку' : 'Новая заметка'}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Закрыть"
              onClick={onClose}
            />
          </div>

          <div className="modal-body">
            <div className="mb-3">
              <label htmlFor="noteTitle" className="form-label fw-bold">
                Заголовок
              </label>
              <input
                type="text"
                id="noteTitle"
                className="form-control"
                placeholder="Введите заголовок..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="noteCategory" className="form-label fw-bold">
                Тег / Категория
              </label>
              <input
                type="text"
                id="noteCategory"
                className="form-control"
                placeholder="Например: Учеба, Работа..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="mb-3 form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="noteIsPinned"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
              />
              <label className="form-check-label fw-bold" htmlFor="noteIsPinned">
                Закрепить заметку
              </label>
            </div>

            <div className="mb-3">
              <label className="form-label fw-bold">Текст заметки</label>
              <QuillEditor
                initialHtml={note ? note.content : ''}
                onChange={handleEditorChange}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="noteAttachments" className="form-label fw-bold">
                Вложенные файлы (отдельно)
              </label>
              <input
                type="file"
                id="noteAttachments"
                className="form-control mb-2"
                multiple
                onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
              />

              {existingAttachments.length > 0 && (
                <div className="small text-muted">
                  <strong>Существующие файлы:</strong>
                  <div className="d-flex flex-wrap gap-2 mt-1">
                    {existingAttachments.map((att) => (
                      <span
                        key={att.id}
                        className="badge bg-secondary d-flex align-items-center gap-1 p-2"
                      >
                        <a
                          href={att.filePath}
                          download={att.fileName}
                          className="text-white text-decoration-none"
                        >
                          {att.fileName}
                        </a>
                        <button
                          type="button"
                          className="btn-close btn-close-white btn-sm"
                          title="Удалить файл"
                          onClick={() => handleRemoveAttachment(att.id)}
                        />
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="button" className="btn btn-primary px-4" onClick={handleSubmit}>
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}