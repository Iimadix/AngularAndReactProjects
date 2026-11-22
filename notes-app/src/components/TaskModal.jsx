import { useState } from 'react';

function toLocalDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getInitialDueDate(task, initialDate) {
  if (task?.dueDate) {
    return task.dueDate.slice(0, 10);
  }
  if (initialDate) {
    return initialDate;
  }
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalDateString(tomorrow);
}

export default function TaskModal({
  task,
  initialDate = null,
  onClose,
  onSave,
  onDelete,
}) {
  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task?.description || '');
  const [dueDate, setDueDate] = useState(() => getInitialDueDate(task, initialDate));
  const [priority, setPriority] = useState(
    task !== null && task !== undefined ? String(task.priority) : '1'
  );
  const [error, setError] = useState('');

  const todayStr = toLocalDateString(new Date());

  const handleSubmit = () => {
    if (!title.trim()) {
      setError('Укажите заголовок!');
      return;
    }

    if (!dueDate) {
      setError('Укажите срок выполнения!');
      return;
    }

    const isDateChanged = !task || task.dueDate?.slice(0, 10) !== dueDate;
    if (isDateChanged && dueDate < todayStr) {
      setError('Нельзя поставить задачу в прошлое! Выберите сегодняшнюю или будущую дату.');
      return;
    }

    onSave({
      id: task?.id ?? null,
      title: title.trim(),
      description: description.trim(),
      dueDate,
      priority: parseInt(priority, 10),
      isCompleted: task ? task.isCompleted : false,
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
        className="modal-dialog modal-dialog-centered"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content shadow">
          <div className="modal-header bg-light">
            <h5 className="modal-title">
              {task ? 'Редактировать задачу' : 'Новая задача'}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Закрыть"
              onClick={onClose}
            />
          </div>

          <div className="modal-body">
            {error && <div className="alert alert-danger py-2">{error}</div>}

            <div className="mb-3">
              <label htmlFor="taskTitle" className="form-label fw-bold">
                Название задачи
              </label>
              <input
                type="text"
                id="taskTitle"
                className="form-control"
                placeholder="Что нужно сделать?..."
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError('');
                }}
              />
            </div>

            <div className="mb-3">
              <label htmlFor="taskDescription" className="form-label fw-bold">
                Описание / Детали
              </label>
              <textarea
                id="taskDescription"
                className="form-control"
                rows="3"
                placeholder="Добавьте подробностей..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="taskDueDate" className="form-label fw-bold">
                  Срок выполнения
                </label>
                <input
                  type="date"
                  id="taskDueDate"
                  className="form-control"
                  min={todayStr}
                  value={dueDate}
                  onChange={(e) => {
                    setDueDate(e.target.value);
                    setError('');
                  }}
                />
              </div>

              <div className="col-md-6 mb-3">
                <label htmlFor="taskPriority" className="form-label fw-bold">
                  Приоритет
                </label>
                <select
                  id="taskPriority"
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="0">Низкий</option>
                  <option value="1">Средний</option>
                  <option value="2">Высокий</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer d-flex justify-content-between">
            <div>
              {task && onDelete && (
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => {
                    if (window.confirm('Вы уверены, что хотите удалить эту задачу?')) {
                      onDelete(task.id);
                    }
                  }}
                >
                  Удалить
                </button>
              )}
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Отмена
              </button>
              <button type="button" className="btn btn-success px-4" onClick={handleSubmit}>
                Сохранить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}