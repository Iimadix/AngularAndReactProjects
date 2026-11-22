import { useState } from 'react';
import NoteModal from './NoteModal';

export default function NotesSection({
  notes,
  onSaveNote,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDelete,
}) {
  const [isViewingTrash, setIsViewingTrash] = useState(false);
  const [modalState, setModalState] = useState({ open: false, note: null });

  const activeNotes = notes
    .filter((n) => !n.isDeleted)
    .sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  const trashNotes = notes
    .filter((n) => n.isDeleted)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const openCreateModal = () => setModalState({ open: true, note: null });
  const openEditModal = (note) => setModalState({ open: true, note });
  const closeModal = () => setModalState({ open: false, note: null });

  const handleSave = (data) => {
    onSaveNote(data);
    closeModal();
  };

  return (
    <div className="container mt-4 position-relative">
      <div className="mx-auto" style={{ maxWidth: '600px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">
            {isViewingTrash ? 'КОРЗИНА' : 'ЗАМЕТОЧКИ'}
          </h2>
          <div>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm me-2"
              onClick={() => setIsViewingTrash((v) => !v)}
            >
              {isViewingTrash ? '📝 К заметкам' : '🗑️ Корзина'}
            </button>
            {!isViewingTrash && (
              <button
                type="button"
                className="btn btn-primary rounded-circle shadow"
                style={{ width: '50px', height: '50px', fontSize: '24px', lineHeight: 1 }}
                onClick={openCreateModal}
                title="Добавить заметку"
              >
                +
              </button>
            )}
          </div>
        </div>

        {!isViewingTrash ? (
          activeNotes.length === 0 ? (
            <div className="text-center text-muted">Заметок пока нет.</div>
          ) : (
            activeNotes.map((note) => (
              <div
                key={note.id}
                className={`card mb-3 shadow-sm note-card ${
                  note.isPinned ? 'border-primary bg-light' : ''
                }`}
                style={{ cursor: 'pointer' }}
                onClick={() => openEditModal(note)}
              >
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      {note.category && (
                        <span className="badge bg-info text-dark me-2">
                          #{note.category}
                        </span>
                      )}
                      <h5
                        className="card-title fw-bold mb-0 d-inline-block"
                        style={{ wordBreak: 'break-word' }}
                      >
                        {note.title}
                      </h5>
                    </div>
                    <div className="d-flex align-items-center">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-warning border-0"
                        title={note.isPinned ? 'Открепить' : 'Закрепить'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePin(note.id);
                        }}
                      >
                        📌
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger border-0 fw-bold"
                        title="В корзину"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (window.confirm('Вы уверены, что хотите перенести эту заметку в корзину?')) {
                            onSoftDelete(note.id);
                          }
                        }}
                      >
                        &times;
                      </button>
                    </div>
                  </div>

                  <small className="text-muted d-block mb-2">
                    {note.createdAt
                    ? new Date(note.createdAt).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                        })
                    : ''}
                  </small>

                  <div
                    className="card-text ql-editor p-0 mb-2"
                    style={{ maxHeight: '250px', overflow: 'auto' }}
                    dangerouslySetInnerHTML={{ __html: note.content }}
                  />

                  {note.attachments && note.attachments.length > 0 && (
                    <div className="mt-3 pt-2 border-top">
                      <strong>Вложения:</strong>
                      <ul className="mb-0 ps-3">
                        {note.attachments.map((att) => (
                          <li key={att.id} onClick={(e) => e.stopPropagation()}>
                            <a href={att.filePath} download={att.fileName}>
                              {att.fileName}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))
          )
        ) : trashNotes.length === 0 ? (
          <div className="text-center text-muted">Корзина пуста.</div>
        ) : (
          trashNotes.map((note) => (
            <div key={note.id} className="card mb-3 shadow-sm border-danger">
              <div className="card-body">
                <h5 className="card-title fw-bold">{note.title}</h5>
                <div
                  className="card-text ql-editor p-0 mb-2"
                  style={{ maxHeight: '150px', overflow: 'auto' }}
                  dangerouslySetInnerHTML={{ __html: note.content }}
                />
                <div className="d-flex justify-content-between mt-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    onClick={() => onRestore(note.id)}
                  >
                    ♻️ Восстановить
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      if (window.confirm('Удалить заметку навсегда? Это действие необратимо.')) {
                        onPermanentDelete(note.id);
                      }
                    }}
                  >
                    ❌ Удалить навсегда
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalState.open && (
        <NoteModal
          note={modalState.note}
          onClose={closeModal}
          onSave={handleSave}
        />
      )}
    </div>
  );
}