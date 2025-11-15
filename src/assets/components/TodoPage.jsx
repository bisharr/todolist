// src/components/TodoPage.jsx
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "../../firebase.";

export default function TodoPage({ user }) {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [loading, setLoading] = useState(true);

  // Nice derived values
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.done).length;
  const remainingTasks = totalTasks - completedTasks;
  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  const today = new Date();
  const formattedDate = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const username =
    user?.email?.split("@")[0]?.charAt(0).toUpperCase() +
      user?.email?.split("@")[0]?.slice(1) || "User";

  // Listen to this user's tasks in real time
  useEffect(() => {
    const ref = collection(db, "tasks");
    const q = query(ref, where("uid", "==", user.uid));

    const unsub = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      // Sort by createdAt (newest first) if it exists
      items.sort((a, b) => {
        const aTime =
          (a.createdAt && a.createdAt.seconds) ||
          (a.createdAt &&
            a.createdAt.getTime &&
            a.createdAt.getTime() / 1000) ||
          0;
        const bTime =
          (b.createdAt && b.createdAt.seconds) ||
          (b.createdAt &&
            b.createdAt.getTime &&
            b.createdAt.getTime() / 1000) ||
          0;
        return bTime - aTime;
      });

      setTasks(items);
      setLoading(false);
    });

    return () => unsub();
  }, [user.uid]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      await addDoc(collection(db, "tasks"), {
        uid: user.uid,
        title: newTaskTitle.trim(),
        done: false,
        createdAt: new Date(),
      });
      setNewTaskTitle("");
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  const toggleTaskDone = async (task) => {
    try {
      const ref = doc(db, "tasks", task.id);
      await updateDoc(ref, { done: !task.done });
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const ref = doc(db, "tasks", taskId);
      await deleteDoc(ref);
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="w-full max-w-3xl">
      <div className="bg-white shadow-xl rounded-2xl p-6 md:p-8 space-y-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              MyTasks
            </h1>
            <p className="text-xs md:text-sm text-slate-500">
              Hello, <span className="font-semibold">{username}</span>{" "}
              <span className="hidden sm:inline">({user.email})</span>
            </p>
            <p className="text-xs md:text-sm text-slate-400">{formattedDate}</p>
          </div>
          <button
            onClick={handleLogout}
            className="self-start md:self-auto text-xs md:text-sm rounded-full border border-slate-200 px-4 py-1.5 hover:bg-slate-50"
          >
            Logout
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Total tasks</p>
            <p className="text-2xl font-semibold text-slate-900">
              {totalTasks}
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Completed</p>
            <p className="text-2xl font-semibold text-emerald-600">
              {completedTasks}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {remainingTasks} task{remainingTasks !== 1 && "s"} remaining
            </p>
          </div>
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs text-slate-500 mb-1">Progress</p>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-slate-900">
                {completionRate}%
              </span>
              <span className="text-[11px] text-slate-500">
                {totalTasks === 0 ? "Start by adding a task" : "Keep going!"}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${completionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Add task form */}
        <form
          onSubmit={handleAddTask}
          className="flex flex-col sm:flex-row gap-2 mt-2"
        >
          <input
            type="text"
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="New task (e.g. Submit assignment, buy groceries...)"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <button
            type="submit"
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 transition"
          >
            Add
          </button>
        </form>

        {/* Tasks list */}
        <div className="border-t border-slate-200 pt-3 mt-2">
          {loading ? (
            <p className="text-sm text-slate-500">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="text-sm text-slate-500">
              No tasks yet. Add your first task above.
            </p>
          ) : (
            <ul className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 hover:bg-slate-50"
                >
                  <button
                    type="button"
                    onClick={() => toggleTaskDone(task)}
                    className="flex items-center gap-2 flex-1 text-left"
                  >
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                        task.done
                          ? "bg-green-500 border-green-500"
                          : "border-slate-300"
                      }`}
                    >
                      {task.done && (
                        <span className="text-[10px] text-white">✓</span>
                      )}
                    </span>
                    <span
                      className={`text-sm ${
                        task.done
                          ? "line-through text-slate-400"
                          : "text-slate-800"
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="text-xs text-red-500 hover:text-red-600"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
