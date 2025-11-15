// src/components/AuthPage.jsx
import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../../firebase.";

export default function AuthPage() {
  const [isRegisterMode, setIsRegisterMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      if (isRegisterMode) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      // onAuthStateChanged in App.jsx will pick up the logged-in user
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white shadow-xl rounded-2xl p-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2 text-center">
          MyTasks
        </h1>
        <p className="text-sm text-slate-500 mb-6 text-center">
          {isRegisterMode
            ? "Create an account to manage your tasks."
            : "Log in to see your tasks."}
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 text-red-700 text-sm px-3 py-2">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              type="email"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2.5 transition"
          >
            {isRegisterMode ? "Sign up" : "Log in"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-slate-600">
          {isRegisterMode ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                className="text-blue-600 font-medium hover:underline"
                onClick={() => setIsRegisterMode(false)}
              >
                Log in
              </button>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                className="text-blue-600 font-medium hover:underline"
                onClick={() => setIsRegisterMode(true)}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
