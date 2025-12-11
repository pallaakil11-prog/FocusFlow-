import React, { useState, useEffect } from 'react';
import './App.css';

// Configuration for timer modes (in minutes)
const MODES = {
  focus: { time: 25 * 60, label: 'Focus' },
  short: { time: 5 * 60, label: 'Short Break' },
  long: { time: 15 * 60, label: 'Long Break' }
};

function App() {
  // State: Navigation
  const [view, setView] = useState('timer'); // 'timer', 'tasks', 'reports'

  // State: Timer
  const [mode, setMode] = useState('focus');
  const [timeLeft, setTimeLeft] = useState(MODES.focus.time);
  const [isActive, setIsActive] = useState(false);

  // State: Tasks
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Check emails', completed: false, sessions: 0 },
    { id: 2, title: 'Write documentation', completed: false, sessions: 1 }
  ]);
  const [newTask, setNewTask] = useState('');
  const [activeTask, setActiveTask] = useState(null);

  // Timer Logic
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Optional: Play sound or notification here
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  // Mode Switching
  const switchMode = (newMode) => {
    setMode(newMode);
    setTimeLeft(MODES[newMode].time);
    setIsActive(false);
  };

  // Task Management
  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), title: newTask, completed: false, sessions: 0 }]);
    setNewTask('');
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
    if (activeTask && activeTask.id === id) setActiveTask(null);
  };

  const startTask = (task) => {
    setActiveTask(task);
    setView('timer');
  };

  // Helper: Format Time
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // 1. Timer View
  const renderTimer = () => (
    <div className="timer-container">
      <div className="mode-tabs">
        {Object.keys(MODES).map(m => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            style={{
              background: mode === m ? 'rgba(255,255,255,0.2)' : 'transparent',
              opacity: mode === m ? 1 : 0.7
            }}
          >
            {MODES[m].label}
          </button>
        ))}
      </div>

      <div className="time-display">{formatTime(timeLeft)}</div>

      <div className="current-task-indicator">
        {activeTask ? `Working on: ${activeTask.title}` : 'No active task'}
      </div>

      <div className="timer-controls">
        <button className="btn-main" onClick={() => setIsActive(!isActive)}>
          {isActive ? 'PAUSE' : 'START'}
        </button>
        <button className="btn-reset" onClick={() => { setIsActive(false); setTimeLeft(MODES[mode].time); }}>
          RESET
        </button>
      </div>
    </div>
  );

  // 2. Task View
  const renderTasks = () => (
    <div className="tasks-container">
      <h2>Task Queue</h2>
      <form onSubmit={addTask} className="task-form">
        <input
          type="text"
          placeholder="What are you working on?"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <button type="submit">+</button>
      </form>

      <div className="task-list">
        {tasks.map(task => (
          <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''} ${activeTask?.id === task.id ? 'active-task' : ''}`}>
            <div className="task-left">
              <input type="checkbox" checked={task.completed} onChange={() => toggleTask(task.id)} />
              <div className="task-info">
                <span>{task.title}</span>
                <small>{task.sessions} sessions completed</small>
              </div>
            </div>
            <div className="task-actions">
              <button className="btn-select" onClick={() => startTask(task)}>
                {activeTask?.id === task.id ? 'Active' : 'Select'}
              </button>
              <button className="btn-delete" onClick={() => deleteTask(task.id)}>×</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // 3. Reports View
  const renderReports = () => {
    // Mock statistics calculations
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalSessions = tasks.reduce((acc, t) => acc + t.sessions, 0);
    const focusHours = (totalSessions * 25) / 60;

    return (
      <div className="reports-container">
        <div className="stats-grid">
          <div className="stat-card">
            <h3>{focusHours.toFixed(1)}</h3>
            <p>Focus Hours</p>
          </div>
          <div className="stat-card">
            <h3>{completedTasks}</h3>
            <p>Tasks Completed</p>
          </div>
          <div className="stat-card">
            <h3>{totalSessions}</h3>
            <p>Total Sessions</p>
          </div>
        </div>

        <h3>Activity History</h3>
        <ul className="history-list">
          <li>
            <span>Yesterday</span>
            <span>4.5 hours</span>
          </li>
          <li>
            <span>Last Week</span>
            <span>22.0 hours</span>
          </li>
          {/* Mock data */}
        </ul>
      </div>
    );
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>FocusFlow</h1>
        <nav>
          <button className={view === 'timer' ? 'active' : ''} onClick={() => setView('timer')}>Timer</button>
          <button className={view === 'tasks' ? 'active' : ''} onClick={() => setView('tasks')}>Tasks</button>
          <button className={view === 'reports' ? 'active' : ''} onClick={() => setView('reports')}>Reports</button>
        </nav>
      </header>
      <main className="main-content">
        {view === 'timer' && renderTimer()}
        {view === 'tasks' && renderTasks()}
        {view === 'reports' && renderReports()}
      </main>
    </div>
  );
}

export default App;