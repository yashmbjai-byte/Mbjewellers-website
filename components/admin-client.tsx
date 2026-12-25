"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { AdminPiece, Category, Order, OrderStage, PieceStatus, StyleGroup } from "@/lib/types";
import { parseTagText } from "@/lib/tag-parse";

export async function adminAction(body: unknown): Promise<string> {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || "Action failed");
  return "Saved.";
}
const numOrNull = (v: string) => (v.trim() === "" ? null : Number(v));

export function PieceForm({ piece, categories, presetCategoryId }: { piece?: AdminPiece; categories: Category[]; presetCategoryId?: string }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [f, setF] = useState({
    code: piece?.code ?? "", name: piece?.name ?? "", categoryId: piece?.categoryId ?? presetCategoryId ?? categories[0]?.id ?? "",
    status: piece?.status ?? "available", purity: piece?.purity ?? "91.6",
    grossWeight: piece?.grossWeight?.toString() ?? "", lessWeight: piece?.lessWeight?.toString() ?? "",
    netWeight: piece?.netWeight?.toString() ?? "", featured: piece?.featured ?? false,
    details: piece?.details ?? "", partyName: piece?.partyName ?? "", stoneCharges: piece?.stoneCharges?.toString() ?? "",
  });
  const [media, setMedia] = useState<{ url: string; kind: "image" | "video" }[]>(
    (piece?.media ?? []).map(m => ({ url: m.url, kind: m.kind })));
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(0);
  const tagRef = useRef<HTMLInputElement>(null);
  const mediaRef = useRef(media); mediaRef.current = media;
  const set = (k: string, v: string | boolean) => setF(prev => ({ ...prev, [k]: v }));

  async function prepareImage(file: File): Promise<File> {
    if (!file.type.startsWith("image/")) return file;
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
      canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, "image/jpeg", 0.85));
      if (blob) return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch { /* fall through with original file */ }
    return file;
  }
  async function uploadFiles(files: FileList | null) {
    if (!files) return;
    for (const raw of Array.from(files)) {
      setUploading(u => u + 1); setMsg("Uploading photo… please wait before saving.");
      try {
        const file = await prepareImage(raw);
        setPreviews(p => [...p, URL.createObjectURL(file)]);
        const fd = new FormData(); fd.append("file", file);
        const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await r.json().catch(() => ({}));
        if (!r.ok) { setMsg(data.error || "Upload failed"); continue; }
        if (data.url) { const next=[...mediaRef.current,{url:data.url,kind:data.kind}]; mediaRef.current=next; setMedia(next); setMsg(`Photo uploaded ✓ (${next.length} photo) Now save the piece.`); }
        else setMsg(data.note || "File checked.");
      } finally { setUploading(u => Math.max(0, u - 1)); }
    }
  }
  async function ocrTag(file: File | undefined) {
    if (!file) return;
    setMsg("Reading tag photo…");
    try {
      const Tesseract = (await import("tesseract.js")).default;
      const { data } = await Tesseract.recognize(file, "eng");
      const t = parseTagText(data.text);
      setF(prev => ({ ...prev,
        code: t.code ?? prev.code, name: t.name ?? prev.name, purity: t.purity ?? prev.purity,
        grossWeight: t.grossWeight?.toString() ?? prev.grossWeight,
        lessWeight: t.lessWeight?.toString() ?? prev.lessWeight,
        netWeight: t.netWeight?.toString() ?? prev.netWeight }));
      setMsg("Tag read — please check every field and confirm before saving. Nothing was saved automatically.");
    } catch { setMsg("Could not read the tag photo. Please enter the tag details manually."); }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await adminAction({ action: "upsertPiece", piece: { id: piece?.id, code: f.code, name: f.name, categoryId: f.categoryId,
        status: f.status, purity: f.purity, grossWeight: numOrNull(f.grossWeight), lessWeight: numOrNull(f.lessWeight),
        netWeight: Number(f.netWeight), featured: f.featured, media: mediaRef.current,
        details: f.details.trim() || null, partyName: f.partyName.trim() || null, stoneCharges: numOrNull(f.stoneCharges) } });
      setMsg("Piece saved."); router.refresh();
      if (!piece) router.push(`/admin/piece/${encodeURIComponent(f.code)}`);
    } catch (err) { setMsg(err instanceof Error ? err.message : "Failed"); }
  }
  return (
    <form className="admin-form" onSubmit={submit}>
      <fieldset>
        <legend>Tag details — type manually, or read from tag photo</legend>
        <label>Tag photo — only to auto-fill code/weight, NOT saved as product photo
          <input ref={tagRef} type="file" accept="image/*" onChange={e => ocrTag(e.target.files?.[0])} /></label>
      </fieldset>
      <label>Tag code *<input required value={f.code} onChange={e => set("code", e.target.value)} placeholder="e.g. I26619" /></label>
      <label>Name *<input required value={f.name} onChange={e => set("name", e.target.value)} /></label>
      <label>Category<select value={f.categoryId} onChange={e => set("categoryId", e.target.value)}>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>Status<select value={f.status} onChange={e => set("status", e.target.value)}>
        {["available","reserved","sold","hidden"].map(s => <option key={s} value={s}>{s}</option>)}</select></label>
      <label>Purity<input value={f.purity} onChange={e => set("purity", e.target.value)} /></label>
      <label>Weight / Net Weight (g) *<input required type="number" step="0.001" min="0" value={f.netWeight} onChange={e => set("netWeight", e.target.value)} /></label>
      <label>Gross Weight (g) — optional, only if different<input type="number" step="0.001" min="0" value={f.grossWeight} onChange={e => set("grossWeight", e.target.value)} /></label>
      <label>Less Weight (g) — optional<input type="number" step="0.001" min="0" value={f.lessWeight} onChange={e => set("lessWeight", e.target.value)} /></label>
      <label>Additional details (shown to customers, one per line)<textarea rows={3} value={f.details} onChange={e => set("details", e.target.value)} placeholder={"Dial Price - ₹3,145/-\nLength - 9 inches"} /></label>
      <label><span><input type="checkbox" checked={f.featured} onChange={e => set("featured", e.target.checked)} /> Featured on home page</span></label>
      <fieldset>
        <legend>Product photos &amp; video — these show to customers</legend>
        <label>Add product photos / video here<input type="file" multiple accept="image/*,video/mp4,video/quicktime,video/webm" onChange={e => uploadFiles(e.target.files)} /></label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {media.map((m, i) => (
            <span key={i} style={{ textAlign: "center" }}>
              {m.kind === "image" ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt="" width={80} height={80} style={{ objectFit: "cover", borderRadius: 8 }} /> : <span>▶ video</span>}
              <br /><button type="button" onClick={() => setMedia(media.filter((_, j) => j !== i))}>Remove</button>
              {i > 0 && <button type="button" onClick={() => { const n = [...media]; [n[i-1], n[i]] = [n[i], n[i-1]]; setMedia(n); }}>↑ cover</button>}
            </span>
          ))}
          {previews.map((u, i) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={`p${i}`} src={u} alt="preview" width={80} height={80} style={{ objectFit: "cover", borderRadius: 8, opacity: .7 }} />)}
        </div>
        <label>Or paste photo/video URL<input placeholder="https://…" onKeyDown={e => {
          if (e.key === "Enter") { e.preventDefault(); const v = (e.target as HTMLInputElement).value.trim();
            if (v) { setMedia(m => [...m, { url: v, kind: /\.(mp4|mov|webm)$/i.test(v) ? "video" : "image" }]); (e.target as HTMLInputElement).value = ""; } }
        }} /></label>
      </fieldset>
      <fieldset>
        <legend>Private — admin only, never shown to customers</legend>
        <label>Party name<input value={f.partyName} onChange={e => set("partyName", e.target.value)} /></label>
        <label>Stone charges (₹)<input type="number" step="0.01" min="0" value={f.stoneCharges} onChange={e => set("stoneCharges", e.target.value)} /></label>
      </fieldset>
      <button className="btn gold" type="submit" disabled={uploading > 0}>{uploading > 0 ? "Uploading photo…" : piece ? "Save Changes" : "Add Piece"}</button>
      {msg && <p className="notice">{msg}</p>}
    </form>
  );
}

export function StatusButtons({ piece }: { piece: AdminPiece }) {
  const router = useRouter(); const [msg, setMsg] = useState("");
  const act = async (body: unknown, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    try { await adminAction(body); router.refresh(); } catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
  };
  return (
    <div>
      <p style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        {(["available","reserved","sold","hidden"] as PieceStatus[]).map(s => (
          <button key={s} className={`btn ${piece.status === s ? "gold" : "ghost"}`}
            onClick={() => act({ action: "setStatus", codes: [piece.code], status: s })}>Mark {s}</button>
        ))}
        {piece.deletedAt
          ? <button className="btn" onClick={() => act({ action: "restorePiece", code: piece.code })}>Restore from Trash</button>
          : <button className="btn ghost" onClick={() => act({ action: "deletePieces", codes: [piece.code] }, `Delete ${piece.code}? It goes to trash and can be restored.`)}>Delete</button>}
      </p>
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

export function MarkSoldByTag({ pieces }: { pieces: AdminPiece[] }) {
  const router = useRouter(); const [code, setCode] = useState(""); const [msg, setMsg] = useState("");
  const found = pieces.find(p => p.code.toLowerCase() === code.trim().toLowerCase() && !p.deletedAt);
  return (
    <div>
      <h3>Mark Sold by Tag</h3>
      <p><input value={code} onChange={e => setCode(e.target.value)} placeholder="Type / scan tag code" style={{ padding: ".55rem", borderRadius: 8, border: "1px solid #d8c491" }} /></p>
      {code && (found
        ? <p>{found.name} — {found.netWeight} g — currently {found.status}.{" "}
            <button className="btn gold" onClick={async () => { await adminAction({ action: "setStatus", codes: [found.code], status: "sold" }); setMsg(`${found.code} marked Sold.`); router.refresh(); }}>Confirm Mark Sold</button></p>
        : <p>No piece found with code “{code}”.</p>)}
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

export function BulkByTags({ pieces }: { pieces: AdminPiece[] }) {
  const router = useRouter();
  const [text, setText] = useState(""); const [op, setOp] = useState("sold"); const [msg, setMsg] = useState("");
  const codes = useMemo(() => [...new Set(text.split(/[\n,]+/).map(s => s.trim()).filter(Boolean))], [text]);
  const matched = codes.map(c => pieces.find(p => p.code.toLowerCase() === c.toLowerCase() && !p.deletedAt));
  async function apply() {
    if (!window.confirm(`Apply “${op}” to ${matched.filter(Boolean).length} matched piece(s)?`)) return;
    const hit = matched.filter(Boolean).map(p => p!.code);
    try {
      if (op === "delete") await adminAction({ action: "deletePieces", codes: hit });
      else await adminAction({ action: "setStatus", codes: hit, status: op });
      setMsg(`Done for ${hit.length} piece(s).`); router.refresh();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
  }
  return (
    <div>
      <h3>Bulk Sold / Delete / Hide / Available by Tag Numbers</h3>
      <textarea rows={6} style={{ width: "100%", maxWidth: 560 }} value={text} onChange={e => setText(e.target.value)}
        placeholder={"Paste tag numbers, one per line or comma separated\ne.g.\nI26619\nMB-1001"} />
      {codes.length > 0 && (
        <table style={{ maxWidth: 560 }}><thead><tr><th>Tag</th><th>Result</th></tr></thead>
          <tbody>{codes.map((c, i) => <tr key={c}><td>{c}</td><td>{matched[i] ? `${matched[i]!.name} (${matched[i]!.status})` : "Not found"}</td></tr>)}</tbody></table>
      )}
      <p>
        <select value={op} onChange={e => setOp(e.target.value)}>
          <option value="sold">Mark Sold</option><option value="available">Mark Available</option>
          <option value="hidden">Hide</option><option value="reserved">Mark Reserved</option><option value="delete">Delete (to trash)</option>
        </select>{" "}
        <button className="btn gold" disabled={!matched.some(Boolean)} onClick={apply}>Confirm</button>
      </p>
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

interface Draft { fileName: string; preview: string; code: string; name: string; netWeight: string; grossWeight: string; status: string; url?: string }
export function BulkUpload({ categories, presetCategoryId }: { categories: Category[]; presetCategoryId?: string }) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(presetCategoryId ?? categories[0]?.id ?? "");
  const [drafts, setDrafts] = useState<Draft[]>([]); const [msg, setMsg] = useState("");
  async function onFiles(files: FileList | null) {
    if (!files) return;
    const rows: Draft[] = [];
    for (const file of Array.from(files)) {
      const row: Draft = { fileName: file.name, preview: URL.createObjectURL(file), code: "", name: "", netWeight: "", grossWeight: "", status: "available" };
      const fd = new FormData(); fd.append("file", file);
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await r.json().catch(() => ({}));
      if (data.url) row.url = data.url;
      rows.push(row);
    }
    setDrafts(d => [...d, ...rows]);
  }
  const dupCodes = drafts.map(d => d.code.trim().toLowerCase()).filter((c, i, a) => c && a.indexOf(c) !== i);
  async function publish() {
    const bad = drafts.filter(d => !d.code.trim() || !d.name.trim() || !(Number(d.netWeight) > 0));
    if (bad.length) { setMsg(`${bad.length} row(s) missing code/name/weight.`); return; }
    if (dupCodes.length) { setMsg(`Duplicate codes in list: ${[...new Set(dupCodes)].join(", ")}`); return; }
    try {
      for (const d of drafts) {
        await adminAction({ action: "upsertPiece", piece: { code: d.code.trim(), name: d.name.trim(), categoryId,
          status: d.status, purity: "91.6", grossWeight: numOrNull(d.grossWeight), lessWeight: null,
          netWeight: Number(d.netWeight), featured: false,
          media: d.url ? [{ url: d.url, kind: "image" }] : [], partyName: null, stoneCharges: null } });
      }
      setMsg(`Published ${drafts.length} piece(s).`); setDrafts([]); router.refresh();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
  }
  const upd = (i: number, k: keyof Draft, v: string) => setDrafts(d => d.map((r, j) => j === i ? { ...r, [k]: v } : r));
  return (
    <div>
      <h3>Bulk Upload in One Category</h3>
      <p><label>Category <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></p>
      <p><input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e => onFiles(e.target.files)} /></p>
      {drafts.map((d, i) => (
        <div key={i} style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 8 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.preview} alt={d.fileName} width={64} height={64} style={{ objectFit: "cover", borderRadius: 8 }} />
          <input placeholder="Tag code *" value={d.code} onChange={e => upd(i, "code", e.target.value)} />
          <input placeholder="Name *" value={d.name} onChange={e => upd(i, "name", e.target.value)} />
          <input placeholder="Weight g *" type="number" step="0.001" value={d.netWeight} onChange={e => upd(i, "netWeight", e.target.value)} />
          <input placeholder="Gross g (optional)" type="number" step="0.001" value={d.grossWeight} onChange={e => upd(i, "grossWeight", e.target.value)} />
          <select value={d.status} onChange={e => upd(i, "status", e.target.value)}>
            {["available","reserved","sold","hidden"].map(s => <option key={s} value={s}>{s}</option>)}</select>
          <button type="button" onClick={() => setDrafts(drafts.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      {drafts.length > 0 && <button className="btn gold" onClick={publish}>Publish All ({drafts.length})</button>}
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

export function GroupCategoryManager({ groups, categories }: { groups: StyleGroup[]; categories: Category[] }) {
  const router = useRouter(); const [msg, setMsg] = useState("");
  const [newGroup, setNewGroup] = useState("");
  const [cat, setCat] = useState({ name: "", styleGroupId: groups[0]?.id ?? "", newGroupName: "", visible: true });
  const run = async (body: unknown) => { try { await adminAction(body); setMsg("Saved."); router.refresh(); } catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); } };
  return (
    <div>
      <h3>Style Groups (owner-named)</h3>
      <ul>
        {groups.map(g => (
          <li key={g.id}>{g.name}{" "}
            <button onClick={() => { const n = window.prompt("Rename style group", g.name); if (n) run({ action: "upsertGroup", id: g.id, name: n }); }}>Rename</button>{" "}
            <button onClick={() => {
              const others = groups.filter(x => x.id !== g.id);
              if (!others.length) { setMsg("Keep at least one style group."); return; }
              if (window.confirm(`Delete “${g.name}”? Its categories move to “${others[0].name}”.`))
                run({ action: "deleteGroup", id: g.id, reassignTo: others[0].id });
            }}>Delete</button>
          </li>
        ))}
      </ul>
      <p><input value={newGroup} onChange={e => setNewGroup(e.target.value)} placeholder="New style group name" />{" "}
        <button className="btn gold" onClick={() => newGroup.trim() && run({ action: "upsertGroup", name: newGroup.trim() })}>Add Style Group</button></p>

      <h3>Categories</h3>
      <ul>
        {categories.map(c => (
          <li key={c.id}>{c.name} <small>({groups.find(g => g.id === c.styleGroupId)?.name}{c.visible ? "" : ", hidden"})</small>{" "}
            <button onClick={() => run({ action: "upsertCategory", id: c.id, name: c.name, styleGroupId: c.styleGroupId, coverImage: c.coverImage ?? null, visible: !c.visible })}>{c.visible ? "Hide" : "Show"}</button>{" "}
            <button onClick={() => { const n = window.prompt("Rename category", c.name); if (n) run({ action: "upsertCategory", id: c.id, name: n, styleGroupId: c.styleGroupId, coverImage: c.coverImage ?? null, visible: c.visible }); }}>Rename</button>{" "}
            <button onClick={() => window.confirm(`Delete category “${c.name}”?`) && run({ action: "deleteCategory", id: c.id })}>Delete</button>
          </li>
        ))}
      </ul>
      <form className="admin-form" onSubmit={async e => {
        e.preventDefault();
        const gid = cat.styleGroupId;
        if (cat.newGroupName.trim()) {
          await run({ action: "upsertGroup", name: cat.newGroupName.trim() });
          setMsg("Style group added — now select it above and add the category."); router.refresh(); return;
        }
        await run({ action: "upsertCategory", name: cat.name, styleGroupId: gid, visible: cat.visible });
      }}>
        <h4>Add Category</h4>
        <label>Category name<input required value={cat.name} onChange={e => setCat({ ...cat, name: e.target.value })} placeholder="e.g. Daily Use Chain" /></label>
        <label>Style group<select value={cat.styleGroupId} onChange={e => setCat({ ...cat, styleGroupId: e.target.value })}>
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
        <label>…or type a new style group<input value={cat.newGroupName} onChange={e => setCat({ ...cat, newGroupName: e.target.value })} /></label>
        <label><span><input type="checkbox" checked={cat.visible} onChange={e => setCat({ ...cat, visible: e.target.checked })} /> Visible to customers</span></label>
        <button className="btn gold" type="submit">Add Category</button>
      </form>
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

const STAGES: { id: OrderStage; label: string }[] = [
  { id: "enquiry", label: "Enquiry" }, { id: "price_confirmed", label: "Price Confirmed" },
  { id: "prepaid", label: "Prepaid Payment Received" }, { id: "reserved_paid", label: "Reserved / Paid" },
  { id: "bvc_booked", label: "BVC Booking / Tracking" }, { id: "delivered", label: "Delivered" }, { id: "sold", label: "Sold" },
];
export function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter(); const [msg, setMsg] = useState("");
  const [f, setF] = useState({ customerName: "", phone: "", address: "", pincode: "", pieceCode: "", amountPaid: "", paymentReference: "", trackingId: "", stage: "enquiry" as OrderStage });
  const set = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));
  async function save(order: Record<string, unknown>) {
    try { await adminAction({ action: "upsertOrder", order }); setMsg("Order saved."); router.refresh(); }
    catch (e) { setMsg(e instanceof Error ? e.message : "Failed"); }
  }
  return (
    <div>
      <p>Flow: Enquiry → Price Confirmed → Prepaid → Reserved/Paid → BVC Booking/Tracking → Delivered → Sold.
        Prepaid orders only, shipped via BVC Logistics (admin-only name).</p>
      <form className="admin-form" onSubmit={e => { e.preventDefault();
        save({ ...f, amountPaid: numOrNull(f.amountPaid) }); }}>
        <h3>New Order</h3>
        <label>Customer name<input required value={f.customerName} onChange={e => set("customerName", e.target.value)} /></label>
        <label>Phone<input required value={f.phone} onChange={e => set("phone", e.target.value)} /></label>
        <label>Address<textarea value={f.address} onChange={e => set("address", e.target.value)} /></label>
        <label>Pincode<input value={f.pincode} onChange={e => set("pincode", e.target.value)} /></label>
        <label>Piece code<input required value={f.pieceCode} onChange={e => set("pieceCode", e.target.value)} /></label>
        <label>Amount paid (₹)<input type="number" step="0.01" value={f.amountPaid} onChange={e => set("amountPaid", e.target.value)} /></label>
        <label>Payment reference<input value={f.paymentReference} onChange={e => set("paymentReference", e.target.value)} /></label>
        <label>BVC tracking ID<input value={f.trackingId} onChange={e => set("trackingId", e.target.value)} /></label>
        <label>Stage<select value={f.stage} onChange={e => set("stage", e.target.value)}>
          {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
        <button className="btn gold" type="submit">Add Order</button>
      </form>
      <h3>Orders</h3>
      {orders.length === 0 ? <p>No orders yet.</p> : (
        <table><thead><tr><th>Customer</th><th>Piece</th><th>Amount</th><th>BVC Tracking</th><th>Stage</th></tr></thead>
          <tbody>{orders.map(o => (
            <tr key={o.id}><td>{o.customerName}<br /><small>{o.phone} · {o.pincode}</small></td><td>{o.pieceCode}</td>
              <td>{o.amountPaid ?? "—"}</td><td>{o.trackingId || "—"}</td>
              <td><select value={o.stage} onChange={e => save({ ...o, stage: e.target.value })}>
                {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></td></tr>
          ))}</tbody></table>
      )}
      {msg && <p className="notice">{msg}</p>}
    </div>
  );
}

export function AdminSearch({ groups, categories, pieces }: { groups: StyleGroup[]; categories: Category[]; pieces: AdminPiece[] }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const catHits = needle ? categories.filter(c => c.name.toLowerCase().includes(needle)) : [];
  const groupHits = needle ? groups.filter(g => g.name.toLowerCase().includes(needle)) : [];
  const pieceHits = needle ? pieces.filter(p => !p.deletedAt && (p.name.toLowerCase().includes(needle) || p.code.toLowerCase().includes(needle))).slice(0, 20) : [];
  return (
    <div>
      <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search category / style / item / tag code"
        style={{ width: "100%", maxWidth: 560, padding: ".7rem 1rem", borderRadius: 999, border: "1px solid #d8c491" }} />
      {needle && (
        <ul>
          {groupHits.map(g => <li key={g.id}>Style: <Link href={`/admin#group-${g.slug}`}>{g.name}</Link></li>)}
          {catHits.map(c => <li key={c.id}>Category: <Link href={`/admin/category/${c.slug}`}>{c.name}</Link></li>)}
          {pieceHits.map(p => <li key={p.id}>Item: <Link href={`/admin/piece/${encodeURIComponent(p.code)}`}>{p.name} — {p.code} ({p.status})</Link></li>)}
          {!catHits.length && !groupHits.length && !pieceHits.length && <li>No matches.</li>}
        </ul>
      )}
    </div>
  );
}
