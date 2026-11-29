import { useMemo, useState } from 'react';
import NoteModal from './NoteModal';

function stripHtml(html) {
  if (!html) return '';
  const div = document.createElement('div');
  div.innerHTML = html;
  return (div.textContent || div.innerText || '').trim();
}

export default function NotesSection({
  notes,
  onSaveNote,
  onTogglePin,
  onSoftDelete,
  onRestore,
  onPermanentDelete,
  onEmptyTrash,
}) {
  const [isViewingTrash, setIsViewingTrash] = useState(false);
  const [modalState, setModalState] = useState({ open: false, note: null });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const baseList = useMemo(() => {
    if (!isViewingTrash) {
      return notes
        .filter((n) => !n.isDeleted)
        .sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
    }
    return notes
      .filter((n) => n.isDeleted)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [notes, isViewingTrash]);

  const categories = useMemo(() => {
    const set = new Set();
    baseList.forEach((n) => {
      if (n.category && n.category.trim()) {
        set.add(n.category.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ru'));
  }, [baseList]);

  const visibleNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseList.filter((n) => {
      if (selectedCategory && (n.category || '').trim() !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      const inTitle = (n.title || '').toLowerCase().includes(q);
      const inCategory = (n.category || '').toLowerCase().includes(q);
      const inText = stripHtml(n.content).toLowerCase().includes(q);
      return inTitle || inCategory || inText;
    });
  }, [baseList, searchQuery, selectedCategory]);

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
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="mb-0">
            {isViewingTrash ? 'КОРЗИНА' : 'ЗАМЕТОЧКИ'}
          </h2>
          <div className="d-flex align-items-center gap-2">
            {isViewingTrash && baseList.length > 0 && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (window.confirm('Удалить все заметки из корзины навсегда? Это действие необратимо.')) {
                    onEmptyTrash();
                  }
                }}
              >
                Очистить корзину
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={() => {
                setIsViewingTrash((v) => !v);
                setSelectedCategory('');
              }}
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

        {/* Поиск и фильтр по тегу */}
        <div className="row g-2 mb-3">
          <div className="col-sm-7">
            <div className="input-group input-group-sm">
              <input
                type="text"
                className="form-control"
                placeholder="Поиск по заголовку и тексту..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSearchQuery('')}
                  title="Очистить поиск"
                >
                  &times;
                </button>
              )}
            </div>
          </div>
          <div className="col-sm-5">
            <select
              className="form-select form-select-sm"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">Все теги</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  #{cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!isViewingTrash ? (
          visibleNotes.length === 0 ? (
            <div className="text-center text-muted">
              {baseList.length === 0 ? 'Заметок пока нет.' : 'Ничего не найдено.'}
            </div>
          ) : (
            visibleNotes.map((note) => (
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
        ) : visibleNotes.length === 0 ? (
          <div className="text-center text-muted">
            {baseList.length === 0 ? 'Корзина пуста.' : 'В корзине ничего не найдено.'}
          </div>
        ) : (
          visibleNotes.map((note) => (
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