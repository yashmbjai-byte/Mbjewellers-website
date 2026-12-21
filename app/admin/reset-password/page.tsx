"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
export default function ResetPassword() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("Checking your secure link…");
  useEffect(() => {
    async function init() {
      const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const access = params.get("access_token");
      const refresh = params.get("refresh_token");
      const err = params.get("error_description");
      if (err) { setMsg(decodeURIComponent(err)); return; }
      const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code);
        if (error) { setMsg(error.message); return; }
        window.history.replaceState(null, "", "/admin/reset-password");
        setReady(true); setMsg(""); return;
      }
      if (!access || !refresh) { setMsg("This link is missing or expired. Ask for a fresh password email, then open the newest link."); return; }
      const { error } = await sb.auth.setSession({ access_token: access, refresh_token: refresh });
      if (error) { setMsg(error.message); return; }
      window.history.replaceState(null, "", "/admin/reset-password");
      setReady(true); setMsg("");
    }
    init();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setMsg("Password must be at least 8 characters."); return; }
    if (password !== confirm) { setMsg("Passwords do not match."); return; }
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const { data, error } = await sb.auth.updateUser({ password });
    if (error) { setMsg(error.message); return; }
    const { data: sessionData } = await sb.auth.getSession();
    if (sessionData.session) {
      document.cookie = `sb-access-token=${sessionData.session.access_token}; path=/; max-age=${sessionData.session.expires_in}; secure; samesite=lax`;
    }
    setMsg("Password saved. Opening admin…");
    router.push("/admin"); router.refresh();
  }
  return (
    <div className="admin-wrap">
      <h2 style={{ color: "var(--maroon)" }}>Set Admin Password</h2>
      {ready ? (
        <form className="admin-form" onSubmit={submit}>
          <label>New Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" /></label>
          <label>Confirm Password<input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" /></label>
          <button className="btn gold" type="submit">Save Password & Open Admin</button>
          {msg && <p className="notice">{msg}</p>}
        </form>
      ) : <p className="notice">{msg}</p>}
    </div>
  );
}
