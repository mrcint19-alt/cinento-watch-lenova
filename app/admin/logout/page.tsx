/*
File: app/admin/logout/page.tsx
Version: v1.0
Updated: 2026-04-25 [Europe/Istanbul]
Status: ADMIN LOGOUT
*/

"use client";

import { useEffect } from "react";

export default function AdminLogoutPage() {
  useEffect(() => {
    document.cookie =
      "cinento_admin=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";

    window.location.href = "/admin/login";
  }, []);

  return (
    <main className="min-h-screen flex items-center justify-center bg-black text-white">
      <p>Logging out...</p>
    </main>
  );
}