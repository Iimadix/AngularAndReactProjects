import { useState } from 'react';
import TaskModal from './TaskModal';

const PRIORITY_BADGES = [
  <span key={0} className="badge bg-secondary">Низкий</span>,
  <span key={1} className="badge bg-info text-dark">Средний</span>,
  <span key={2} className="badge bg-danger">Высокий</span>,
];

function formatTaskDate(dueDate) {
  if (!dueDate) return '—';
  const [y, m, d] = dueDate.slice(0, 10).split('-');
  return `${d}.${m}.${y}`;
}

export default function TasksSection({
  tasks,
  onSaveTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [modalState, setModalState] = useState({ open: false, task: null });

  const openCreateModal = () => setModalState({ open: true, task: null });
  const openEditModal = (task) => setModalState({ open: true, task });
  const closeModal = () => setModalState({ open: false, task: null });

  const handleSave = (data) => {
    onSaveTask(data);
    closeModal();
  };

  const handleDelete = (id) => {
    onDeleteTask(id);
    closeModal();
  };

  return (
    <div className="container mt-4 mx-auto" style={{ maxWidth: '900px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Список задач</h2>
        <button
          type="button"
          className="btn btn-success rounded-circle shadow"
          style={{ width: '50px', height: '50px', fontSize: '24px', lineHeight: 1 }}
          onClick={openCreateModal}
          title="Добавить задачу"
        >
          +
        </button>
      </div>

      <div>
        {tasks.length === 0 ? (
          <div className="text-center text-muted">Задач пока нет.</div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.id}
              className={`card mb-2 shadow-sm ${
                task.isCompleted ? 'bg-light border-success' : ''
              }`}
            >
              <div className="card-body d-flex align-items-center justify-content-between p-3">
                <div className="d-flex align-items-center" style={{ flex: 1, minWidth: 0 }}>
                  <input
                    type="checkbox"
                    className="form-check-input me-3"
                    style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                    checked={task.isCompleted}
                    onChange={() => onToggleTask(task.id)}
                  />
                  <div style={{ cursor: 'pointer' }} onClick={() => openEditModal(task)}>
                    <h6
                      className={`mb-1 fw-bold ${
                        task.isCompleted ? 'text-decoration-line-through text-muted' : ''
                      }`}
                    >
                      {task.title}
                    </h6>
                    <p className="small text-muted mb-0">
                      {task.description || 'Нет описания'}
                    </p>
                  </div>
                </div>

                <div className="text-end ms-3">
                  <div className="mb-1">{PRIORITY_BADGES[task.priority]}</div>
                  <small className="text-muted d-block mb-1">
                        📅 {formatTaskDate(task.dueDate)}
                  </small>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger p-0 border-0"
                    onClick={() => {
                      if (window.confirm('Вы уверены, что хотите удалить эту задачу?')) {
                        onDeleteTask(task.id);
                      }
                    }}
                  >
                    Удалить
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {modalState.open && (
        <TaskModal
          task={modalState.task}
          onClose={closeModal}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}