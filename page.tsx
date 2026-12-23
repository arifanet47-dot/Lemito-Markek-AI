 "use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowser } from "@/lib/supabase-browser";
import { AI_MODELS, DEFAULT_MODEL } from "@/lib/models";

type Message = { role: "user"|"assistant"; content: string };

export default function Dashboard() {
  const [email,setEmail] = useState("");
  const [credits,setCredits] = useState<number|null>(null);
  const [model,setModel] = useState<string>(DEFAULT_MODEL);
  const [prompt,setPrompt] = useState("");
  const [messages,setMessages] = useState<Message[]>([]);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const supabase = createSupabaseBrowser();

  async function refresh() {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setEmail(data.user.email || "");
      const response = await fetch("/api/wallet");
      if (response.ok) { const body = await response.json(); setCredits(body.balance); }
    }
  }
  useEffect(()=>{ void refresh(); },[]);

  async function signIn() {
    const address = window.prompt("Masukkan email untuk menerima magic link:");
    if (!address) return;
    const { error } = await supabase.auth.signInWithOtp({ email: address, options: { emailRedirectTo: window.location.origin+"/dashboard" } });
    alert(error ? error.message : "Magic link dikirim. Periksa email kamu.");
  }
  async function signOut() { await supabase.auth.signOut(); setEmail(""); setCredits(null); }

  async function send() {
    if (!prompt.trim() || busy) return;
    const question = prompt.trim(); setPrompt(""); setError("");
    const next = [...messages,{role:"user" as const,content:question}];
    setMessages(next); setBusy(true);
    try {
      const response = await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model,messages:next})});
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Permintaan gagal");
      setMessages([...next,{role:"assistant",content:body.answer}]);
      setCredits(body.balance);
    } catch(e) { setError(e instanceof Error ? e.message : "Terjadi kesalahan"); }
    finally { setBusy(false); }
  }

  return <main className="shell">
    <nav style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <Link href="/" style={{fontWeight:700,fontSize:20}}>✦ Lemito-Market-AI</Link>
      {email ? <button className="secondary" onClick={signOut}>Keluar</button> : <button className="primary" onClick={signIn}>Login dengan email</button>}
    </nav>
    <h1 style={{marginTop:40}}>AI Workspace</h1>
    <p className="muted">Pilih model, tulis pertanyaan, dan gunakan kredit dari satu wallet.</p>
    <section className="grid" style={{margin:"24px 0"}}>
      <div className="panel" style={{padding:20}}>
        <div className="muted">Akun</div><h3>{email || "Belum login"}</h3>
        {!email && <button className="secondary" onClick={signIn}>Masuk / daftar</button>}
      </div>
      <div className="panel" style={{padding:20}}>
        <div className="muted">Saldo kredit</div><h2>{credits === null ? "—" : credits.toLocaleString("id-ID")}</h2>
        <div className="muted" style={{fontSize:12}}>Kredit internal Lemito</div>
      </div>
    </section>
    <section className="panel" style={{padding:20}}>
      <label className="muted" htmlFor="model">Pilih model AI</label>
      <select id="model" className="field" style={{margin:"8px 0 18px"}} value={model} onChange={e=>setModel(e.target.value)}>
        {AI_MODELS.map(m=><option value={m.id} key={m.id}>{m.name} — {m.provider}</option>)}
      </select>
      <div style={{minHeight:230,maxHeight:460,overflowY:"auto",display:"flex",flexDirection:"column",gap:12,padding:"8px 0"}}>
        {messages.length===0 && <div className="muted" style={{margin:"auto",textAlign:"center"}}><Sparkles size={30}/><p>Mulai percakapan dengan AI pilihanmu.</p></div>}
        {messages.map((m,i)=><div key={i} style={{alignSelf:m.role==="user"?"flex-end":"flex-start",maxWidth:"85%",background:m.role==="user"?"#34305c":"#1c2337",padding:13,borderRadius:13,whiteSpace:"pre-wrap"}}><small className="muted">{m.role==="user"?"Kamu":"AI"}</small><div>{m.content}</div></div>)}
        {busy && <div className="muted">AI sedang berpikir…</div>}
      </div>
      {error && <p style={{color:"#ff8b8b"}}>{error}</p>}
      <textarea className="field" rows={3} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Tulis pertanyaan untuk AI…"/>
      <button className="primary" style={{marginTop:10}} disabled={busy || !email} onClick={send}>{busy?"Memproses…":"Kirim pertanyaan"}</button>
      {!email && <p className="muted" style={{fontSize:12}}>Login terlebih dahulu untuk mengirim pesan.</p>}
    </section>
    <p className="muted" style={{fontSize:12,marginTop:16}}>Catatan: pembelian kredit belum diaktifkan pada starter ini. Admin perlu mengonfigurasi payment gateway dan webhook terverifikasi.</p>
  </main>;
}