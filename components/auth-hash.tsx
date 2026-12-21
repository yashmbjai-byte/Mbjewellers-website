"use client";
import { useEffect } from "react";
export default function AuthHashRedirect() {
  useEffect(() => {
    if (window.location.pathname === "/admin/reset-password") return;
    const hash = window.location.hash;
    if (hash.includes("access_token=") && (hash.includes("type=recovery") || hash.includes("type=invite") || hash.includes("type=signup"))) {
      window.location.replace(`/admin/reset-password${hash}`);
    }
  }, []);
  return null;
}
