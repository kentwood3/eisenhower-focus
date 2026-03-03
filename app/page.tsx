"use client";
import { useState, useEffect } from "react";

type Task = {
  id: string;
  title: string;
  urgent: boolean;
  important: boolean;
  quadrant: string;
  completed: boolean;
  focus: boolean;
  createdAt: number;
};

const uuid = () => Math.random().toString(36).substring(2, 9);

const getQuadrant = (urgent: boolean, important: boolean) => {
  if (urgent && important) return "DO";
  if (!urgent && important) return "SCHEDULE";
  if (urgent && !important) return "DELEGATE";
  return "DELETE";
};

export default function App() {
  const [page, setPage] = useState("tasks");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [important, setImportant] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!title.trim()) return;
    const quadrant = getQuadrant(urgent, important);

    setTasks([
      ...tasks,
      {
        id: uuid(),
        title,
        urgent,
        important,
        quadrant,
        completed: false,
        focus: false,
        createdAt: Date.now(),
      },
    ]);

    setTitle("");
    setUrgent(false);
    setImportant(false);
  };

  const toggleComplete = (id: string) => {
    setTasks(
      tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  const toggleFocus = (id: string) => {
    const focusCount = tasks.filter((t) => t.focus).length;

    setTasks(
      tasks.map((t) => {
        if (t.id === id) {
          if (!t.focus && focusCount >= 5) return t;
          return { ...t, focus: !t.focus };
        }
        return t;
      })
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const resetFocus = () => {
    setTasks(tasks.map((t) => ({ ...t, focus: false, completed: false })));
  };

  const quadrantTasks = (q: string) => tasks.filter((t) => t.quadrant === q);

  const focusTasks = tasks.filter((t) => t.focus);
  const completedFocus = focusTasks.filter((t) => t.completed).length;

  const progress =
    focusTasks.length === 0
      ? 0
      : Math.round((completedFocus / focusTasks.length) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">Eisenhower Focus</h1>

        <div className="flex gap-2 mb-6">
          {[
            { id: "tasks", label: "Add Task" },
            { id: "list", label: "Matrix" },
            { id: "focus", label: "Focus" },
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setPage(p.id)}
              className={`px-4 py-2 rounded-xl transition ${
                page === p.id
                  ? "bg-green-500 text-black"
                  : "bg-slate-800 hover:bg-slate-700"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* ADD TASK PAGE */}
        {page === "tasks" && (
          <div className="bg-slate-900 p-6 rounded-2xl shadow-lg">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task name"
              className="w-full mb-4 p-3 rounded bg-slate-800 outline-none"
            />

            <div className="flex gap-6 mb-4">
              <label className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={urgent}
                  onChange={() => setUrgent(!urgent)}
                />
                Urgent
              </label>

              <label className="flex gap-2 items-center">
                <input
                  type="checkbox"
                  checked={important}
                  onChange={() => setImportant(!important)}
                />
                Important
              </label>
            </div>

            <button
              onClick={addTask}
              className="bg-green-500 hover:bg-green-400 text-black px-6 py-2 rounded-xl font-medium"
            >
              Add Task
            </button>
          </div>
        )}

        {/* MATRIX GRID */}
        {page === "list" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { name: "DO", color: "border-red-500" },
              { name: "DELEGATE", color: "border-yellow-500" },
              { name: "SCHEDULE", color: "border-blue-500" },
              { name: "DELETE", color: "border-gray-500" },
            ].map((q) => (
              <div
                key={q.name}
                className={`bg-slate-900 p-4 rounded-2xl border ${q.color}`}
              >
                <h2 className="font-bold mb-3">{q.name}</h2>

                {quadrantTasks(q.name).map((task) => (
                  <div
                    key={task.id}
                    className="flex justify-between items-center mb-2 bg-slate-800 p-2 rounded"
                  >
                    <span
                      className={
                        task.completed
                          ? "line-through opacity-50"
                          : ""
                      }
                    >
                      {task.title}
                    </span>

                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleComplete(task.id)}
                        className="text-xs bg-slate-700 px-2 py-1 rounded hover:bg-slate-600"
                      >
                        ✓
                      </button>

                      <button
                        onClick={() => toggleFocus(task.id)}
                        className={`text-xs px-2 py-1 rounded ${
                          task.focus
                            ? "bg-green-600"
                            : "bg-slate-700 hover:bg-slate-600"
                        }`}
                      >
                        Focus
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-xs bg-red-600 px-2 py-1 rounded hover:bg-red-500"
                      >
                        X
                      </button>
                    </div>
                  </div>
                ))}

                {quadrantTasks(q.name).length === 0 && (
                  <p className="opacity-40 text-sm">No tasks</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* FOCUS PAGE */}
        {page === "focus" && (
          <div className="bg-slate-900 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-bold">Today's Focus</h2>
              <span className="text-sm opacity-70">
                {focusTasks.length} / 5 selected
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-4 mb-4">
              <div
                className="bg-green-500 h-4 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="mb-4">{progress}% complete</p>

            {focusTasks.map((task) => (
              <div key={task.id} className="flex justify-between mb-2">
                <label>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id)}
                  />{" "}
                  {task.title}
                </label>

                <button
                  onClick={() => toggleFocus(task.id)}
                  className="text-xs bg-slate-700 px-2 py-1 rounded"
                >
                  remove
                </button>
              </div>
            ))}

            {focusTasks.length === 0 && (
              <p className="opacity-50 mb-4">
                Select tasks from Matrix page
              </p>
            )}

            <button
              onClick={resetFocus}
              className="mt-4 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-xl text-sm"
            >
              Reset Focus
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
