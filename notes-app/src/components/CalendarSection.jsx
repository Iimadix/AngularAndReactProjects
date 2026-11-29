import { useState } from 'react';
import TaskModal from './TaskModal';

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarSection({
  tasks,
  onSaveTask,
  onToggleTask,
  onDeleteTask,
}) {
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [modalState, setModalState] = useState({
    open: false,
    task: null,
    initialDate: null,
  });

  const todayStr = getTodayDateString();
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const changeMonth = (direction) => {
    setCalendarDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
  };

  const goToToday = () => {
    setCalendarDate(new Date());
  };

  const openCreateForDay = (dateStr) => {
    if (dateStr < todayStr) {
      alert('Нельзя поставить задачу на прошедшую дату!');
      return;
    }
    setModalState({ open: true, task: null, initialDate: dateStr });
  };

  const openEditModal = (task) => {
    setModalState({ open: true, task, initialDate: null });
  };

  const closeModal = () => {
    setModalState({ open: false, task: null, initialDate: null });
  };

  const handleSave = (data) => {
    onSaveTask(data);
    closeModal();
  };

  const handleDelete = (id) => {
    onDeleteTask(id);
    closeModal();
  };

  const weeks = [];
  let dayCount = 1;
  let nextMonthDay = 1;

  for (let row = 0; row < 6; row++) {
    const cells = [];
    for (let col = 0; col < 7; col++) {
      const cellIndex = row * 7 + col;
      if (cellIndex < firstDayIndex) {
        const prevDay = daysInPrevMonth - firstDayIndex + cellIndex + 1;
        cells.push(
          <td key={cellIndex} className="calendar-other-month">
            <div className="calendar-day-number">{prevDay}</div>
          </td>
        );
      } else if (dayCount <= daysInMonth) {
        const currentDay = dayCount;
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(currentDay).padStart(2, '0')}`;
        const dayTasks = tasks.filter((t) => t.dueDate && t.dueDate.startsWith(dateStr));
        const isPastDay = dateStr < todayStr;
        const isToday = dateStr === todayStr;

        cells.push(
          <td
            key={cellIndex}
            className={`calendar-day-cell ${isPastDay ? 'calendar-past-day' : ''} ${
              isToday ? 'calendar-today' : ''
            }`}
            title={
              isPastDay
                ? 'Нельзя добавить задачу в прошлое'
                : 'Нажмите, чтобы добавить задачу на этот день'
            }
            onClick={() => openCreateForDay(dateStr)}
          >
            <div className="calendar-day-number d-flex justify-content-between align-items-center">
              <span>{currentDay}</span>
              {!isPastDay && <span className="calendar-add-hint">+</span>}
            </div>
            <div style={{ maxHeight: '70px', overflowY: 'auto' }}>
              {dayTasks.map((t) => (
                <div
                  key={t.id}
                  className={`calendar-task-item d-flex align-items-center gap-1 priority-${t.priority} ${
                    t.isCompleted ? 'completed' : ''
                  }`}
                  title={t.title}
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(t);
                  }}
                >
                  <span
                    role="button"
                    title={t.isCompleted ? 'Отметить невыполненной' : 'Отметить выполненной'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTask?.(t.id);
                    }}
                  >
                    {t.isCompleted ? '✅' : '☐'}
                  </span>
                  <span className="text-truncate">{t.title}</span>
                </div>
              ))}
            </div>
          </td>
        );
        dayCount++;
      } else {
        const nextDay = nextMonthDay;
        cells.push(
          <td key={cellIndex} className="calendar-other-month">
            <div className="calendar-day-number">{nextDay}</div>
          </td>
        );
        nextMonthDay++;
      }
    }
    weeks.push(<tr key={row}>{cells}</tr>);
  }

  return (
    <div className="container mt-4 mx-auto" style={{ maxWidth: '900px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Календарь задач</h2>
        <button
          type="button"
          className="btn btn-success rounded-circle shadow"
          style={{ width: '50px', height: '50px', fontSize: '24px', lineHeight: 1 }}
          onClick={() => openCreateForDay(todayStr)}
          title="Добавить задачу на сегодня"
        >
          +
        </button>
      </div>

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex gap-1">
              <button
                type="button"
                className="btn btn-outline-primary btn-sm"
                onClick={() => changeMonth(-1)}
              >
                Пред.
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={goToToday}
              >
                Сегодня
              </button>
            </div>
            <h4 className="mb-0 fw-bold">
              {MONTH_NAMES[month]} {year}
            </h4>
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={() => changeMonth(1)}
            >
              След.
            </button>
          </div>

          <div className="table-responsive">
            <table className="calendar-table">
              <thead>
                <tr>
                  <th>Пн</th>
                  <th>Вт</th>
                  <th>Ср</th>
                  <th>Чт</th>
                  <th>Пт</th>
                  <th>Сб</th>
                  <th>Вс</th>
                </tr>
              </thead>
              <tbody>{weeks}</tbody>
            </table>
          </div>
        </div>
      </div>

      {modalState.open && (
        <TaskModal
          task={modalState.task}
          initialDate={modalState.initialDate}
          onClose={closeModal}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}