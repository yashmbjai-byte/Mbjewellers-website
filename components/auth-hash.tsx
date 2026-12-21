"use client";
import { useEffect } from "react";
export default function AuthHashRedirect() {
  useEffect(() => {
    if (window.location.pathname === "/admin/reset-password") return;
    const hash = window.location.hash;
    const search = window.location.search;
    if (hash.includes("access_token=") || hash.includes("error=") || search.includes("code=")) {
      window.location.replace(`/admin/reset-password${search}${hash}`);
    }
  }, []);
  return null;
}
