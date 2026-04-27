/*
File: app/admin/login/page.tsx
Version: v1.2
Updated: 2026-04-25 [Europe/Istanbul]
Status: COOKIE LOGIN / 30 DAYS SESSION
*/

"use client";

import { useState } from "react";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    if (
      username.trim().toLowerCase() === "cinento_admin" &&
      password.trim() === "Cinento@2026!"
    ) {
      document.cookie =
        "cinento_admin=true; path=/; max-age=2592000; SameSite=Lax";

      window.location.href = "/admin";
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-6 text-white">
      <div className="w-full max-w-md rounded-3xl border border-yellow-500/20 bg-zinc-950 p-8">
        <p className="mb-3 text-center text-xs tracking-[0.35em] text-yellow-500">
          CINENTO ADMIN
        </p>

        <h1 className="mb-8 text-center text-3xl font-bold">Admin Login</h1>

        <input
          placeholder="Username"
          className="mb-3 w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 text-white outline-none focus:border-yellow-500"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="mb-4 w-full rounded-xl border border-zinc-800 bg-black px-4 py-3 text-white outline-none focus:border-yellow-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") login();
          }}
        />

        {error && (
          <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <button
          onClick={login}
          className="w-full rounded-xl bg-yellow-500 py-3 font-bold text-black transition hover:bg-yellow-400"
        >
          Login
        </button>

        <p className="mt-5 text-center text-xs text-zinc-500">
          Session remains active for 30 days unless you logout.
        </p>
      </div>
    </main>
  );
}