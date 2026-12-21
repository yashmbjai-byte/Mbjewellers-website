"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [msg, setMsg] = useState("");
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!configured) { router.push("/admin"); return; }
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.session) { setMsg(error?.message || "Sign-in failed"); return; }
    document.cookie = `sb-access-token=${data.session.access_token}; path=/; max-age=${data.session.expires_in}; secure; samesite=lax`;
    router.push("/admin"); router.refresh();
  }
  return (
    <div className="admin-wrap">
      <h2 style={{ color: "var(--maroon)" }}>Staff Login</h2>
      {!configured && <p className="demo-banner"><strong>Demo mode</strong> — Supabase is not configured, so there is no real login. Continue to the labelled demo admin. Do not enter real private data.</p>}
      <form className="admin-form" onSubmit={submit}>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" /></label>
        <button className="btn gold" type="submit">{configured ? "Sign In" : "Continue to Demo Admin"}</button>
        {msg && <p className="notice">{msg}</p>}
      </form>
      <p>Owner/staff accounts are created in Supabase Auth; enable 2-step verification on each account. See README.</p>
    </div>
  );
}
