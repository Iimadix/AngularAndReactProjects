import { useEffect, useState } from 'react';
import NotesSection from './components/NotesSection';
import TasksSection from './components/TasksSection';
import CalendarSection from './components/CalendarSection';

const NOTES_STORAGE_KEY = 'samopoznanochka_notes_v1';
const TASKS_STORAGE_KEY = 'samopoznanochka_tasks_v1';

function loadFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('notes');
  const [notes, setNotes] = useState(() => loadFromStorage(NOTES_STORAGE_KEY));
  const [tasks, setTasks] = useState(() => loadFromStorage(TASKS_STORAGE_KEY));

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
    } catch {
      alert('Не удалось сохранить заметки: превышен лимит памяти браузера (слишком большие файлы).');
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      alert('Не удалось сохранить задачи.');
    }
  }, [tasks]);

  // === ЗАМЕТКИ ===
  const handleSaveNote = (noteData) => {
    if (noteData.id !== null) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === noteData.id
            ? {
                ...n,
                title: noteData.title,
                category: noteData.category,
                isPinned: noteData.isPinned,
                content: noteData.content,
                attachments: noteData.attachments,
              }
            : n
        )
      );
    } else {
      const newNote = {
        id: Date.now(),
        title: noteData.title,
        category: noteData.category,
        isPinned: noteData.isPinned,
        content: noteData.content,
        attachments: noteData.attachments,
        isDeleted: false,
        createdAt: new Date().toISOString(),
      };
      setNotes((prev) => [newNote, ...prev]);
    }
  };

  const handleTogglePin = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n))
    );
  };

  const handleSoftDeleteNote = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: true } : n))
    );
  };

  const handleRestoreNote = (id) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isDeleted: false } : n))
    );
  };

  const handlePermanentDeleteNote = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleEmptyTrash = () => {
    setNotes((prev) => prev.filter((n) => !n.isDeleted));
  };


  // === ЗАДАЧИ ===
  const handleSaveTask = (taskData) => {
    if (taskData.id !== null) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskData.id
            ? {
                ...t,
                title: taskData.title,
                description: taskData.description,
                dueDate: taskData.dueDate,
                priority: taskData.priority,
                isCompleted: taskData.isCompleted,
              }
            : t
        )
      );
    } else {
      const newTask = {
        id: Date.now(),
        title: taskData.title,
        description: taskData.description,
        dueDate: taskData.dueDate,
        priority: taskData.priority,
        isCompleted: false,
        createdAt: new Date().toISOString(),
      };
      setTasks((prev) => [newTask, ...prev]);
    }
  };

  const handleToggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isCompleted: !t.isCompleted } : t))
    );
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      <header>
        <nav className="navbar navbar-expand-sm navbar-light bg-white border-bottom box-shadow mb-3">
          <div className="container-fluid">
            <a
              href="#top"
              className="navbar-brand fw-bold text-primary"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('notes');
              }}
            >
              САМОПОЗНАНОЧКА
            </a>

            <div className="navbar-collapse collapse show d-sm-inline-flex justify-content-between">
              <ul className="navbar-nav flex-grow-1 nav-pills">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'notes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('notes')}
                  >
                    Заметки
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
                    onClick={() => setActiveTab('tasks')}
                  >
                    Задачи
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${activeTab === 'calendar' ? 'active' : ''}`}
                    onClick={() => setActiveTab('calendar')}
                  >
                    Календарь
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>

      <div className="container">
        <main role="main" className="pb-3">
          {activeTab === 'notes' && (
            <NotesSection
              notes={notes}
              onSaveNote={handleSaveNote}
              onTogglePin={handleTogglePin}
              onSoftDelete={handleSoftDeleteNote}
              onRestore={handleRestoreNote}
              onPermanentDelete={handlePermanentDeleteNote}
              onEmptyTrash={handleEmptyTrash}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksSection
              tasks={tasks}
              onSaveTask={handleSaveTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarSection
              tasks={tasks}
              onSaveTask={handleSaveTask}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </main>
      </div>

      <footer className="border-top footer text-muted">
        <div className="container">&copy; 2026 - САМОПОЗНАНОЧКА</div>
      </footer>
    </>
  );
}