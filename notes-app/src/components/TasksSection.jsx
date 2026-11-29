import { useMemo, useState } from 'react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | '0' | '1' | '2'
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'dueDate' | 'priority'

  const filteredAndSortedTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((t) => {
      if (statusFilter === 'active' && t.isCompleted) return false;
      if (statusFilter === 'completed' && !t.isCompleted) return false;
      if (priorityFilter !== 'all' && String(t.priority) !== priorityFilter) return false;
      if (!q) return true;
      const inTitle = (t.title || '').toLowerCase().includes(q);
      const inDesc = (t.description || '').toLowerCase().includes(q);
      return inTitle || inDesc;
    });

    if (sortBy === 'dueDate') {
      return [...filtered].sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''));
    }
    if (sortBy === 'priority') {
      return [...filtered].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
    }
    return filtered;
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy]);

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
      <div className="d-flex justify-content-between align-items-center mb-3">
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

      {/* Поиск, фильтры и сортировка */}
      <div className="card shadow-sm mb-3">
        <div className="card-body py-2">
          <div className="row g-2 align-items-center">
            <div className="col-md-4">
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Поиск по названию и описанию..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="col-md-4">
              <div className="btn-group btn-group-sm w-100" role="group">
                <button
                  type="button"
                  className={`btn ${statusFilter === 'all' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setStatusFilter('all')}
                >
                  Все
                </button>
                <button
                  type="button"
                  className={`btn ${statusFilter === 'active' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setStatusFilter('active')}
                >
                  Активные
                </button>
                <button
                  type="button"
                  className={`btn ${statusFilter === 'completed' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => setStatusFilter('completed')}
                >
                  Готовые
                </button>
              </div>
            </div>

            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">Приоритет: все</option>
                <option value="2">Высокий</option>
                <option value="1">Средний</option>
                <option value="0">Низкий</option>
              </select>
            </div>

            <div className="col-md-2">
              <select
                className="form-select form-select-sm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="default">Порядок: обычный</option>
                <option value="dueDate">По сроку</option>
                <option value="priority">По приоритету</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div>
        {filteredAndSortedTasks.length === 0 ? (
          <div className="text-center text-muted">
            {tasks.length === 0 ? 'Задач пока нет.' : 'Задачи по фильтру не найдены.'}
          </div>
        ) : (
          filteredAndSortedTasks.map((task) => (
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