'use client';
import { useState } from 'react';
import { LANGS, OPTIONS } from '../../lib/options';

const start = { subject:'', languages:['Hindi'], dominant:'balanced', lines:16, notes:'',
  ...Object.fromEntries(Object.entries(OPTIONS).map(([k,v]) => [k, v[0]])) };
const asText = d => `${d.title}\n\n${d.sections.map(s => `[${s.label}]\n${s.text}`).join('\n\n')}`;

export default function Studio() {
  const [f, setF] = useState(start);
  const [draft, setDraft] = useState(null);
  const [previous, setPrevious] = useState(null);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggle = l => set('languages', f.languages.includes(l) ? f.languages.filter(x => x !== l) : [...f.languages, l]);

  async function generate(e) {
    e?.preventDefault();
    if (busy) return;
    if (!f.subject.trim() || !f.languages.length) return setMsg('Add a subject and pick at least one language.');
    setBusy(true); setMsg('Writing your draft…');
    try {
      const r = await fetch('/api/generate', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ ...f, avoid: history }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      if (draft) setPrevious(draft);
      setDraft({ title: d.title, used: f, sections: d.sections.map(s => ({ label: s.label, text: s.lines.join('\n') })) });
      setHistory(h => [...d.sections.map(s => s.lines[0]), ...h].slice(0, 12));
      setMsg('Draft ready.');
    } catch (err) { setMsg(err.message || 'Generation failed.'); }
    finally { setBusy(false); }
  }
  const select = (k, label) => (<label key={k}>{label}
    <select value={f[k]} onChange={e => set(k, e.target.value)}>{OPTIONS[k].map(o => <option key={o}>{o}</option>)}</select></label>);
  const edit = (i, text) => setDraft(d => ({ ...d, sections: d.sections.map((s, n) => n === i ? { ...s, text } : s) }));
  const copy = () => navigator.clipboard.writeText(asText(draft)).then(() => setMsg('Copied.'), () => setMsg('Could not copy.'));
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([asText(draft)], { type:'text/plain' }));
    a.download = 'lyrics.txt'; a.click(); URL.revokeObjectURL(a.href);
  };

  return (<main className="studio">
    <form onSubmit={generate}>
      <h2>Song concept</h2>
      <label>What is the song about?<textarea rows="3" maxLength="300" value={f.subject} onChange={e => set('subject', e.target.value)} placeholder="The last local train home after a first gig" /></label>
      <label>Creative instructions<textarea rows="2" maxLength="600" value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="First person, clean, mention the rain" /></label>
      <h2>Languages</h2>
      <div className="segments" role="group" aria-label="Languages">{LANGS.map(l => <button type="button" key={l} aria-pressed={f.languages.includes(l)} onClick={() => toggle(l)}>{l}</button>)}</div>
      {f.languages.length > 1 && <label>Lead language<select value={f.dominant} onChange={e => set('dominant', e.target.value)}><option value="balanced">Balanced</option>{f.languages.map(l => <option key={l}>{l}</option>)}</select></label>}
      <h2>Musical direction</h2>
      <div className="grid">{select('genre','Genre')}{select('emotion','Emotion')}</div>
      <h2>Composition</h2>
      <div className="grid">{select('structure','Structure')}<label>Lines<input type="number" min="4" max="80" value={f.lines} onChange={e => set('lines', Number(e.target.value))} /></label></div>
      <details><summary>Advanced settings</summary><div className="grid">{select('tone','Tone')}{select('flow','Rhythm and flow')}{select('script','Script')}</div></details>
      <p className="muted"><strong>Before you generate:</strong> Don’t enter personal or private information. Your text is sent to Google’s AI and, on its free tier, may be used to improve Google’s products. Everyone shares a limited quota, so generation may sometimes be unavailable. Up to 5 requests a minute are allowed.</p>
      <button className="btn primary" disabled={busy}>{busy ? 'Writing…' : 'Generate lyrics'}</button>
    </form>
    <section aria-label="Lyrics editor">
      <div className="actions">
        {draft && <><button onClick={generate} disabled={busy}>Regenerate</button><button onClick={copy}>Copy</button><button onClick={download}>Download TXT</button>
          <button onClick={() => { setPrevious(draft); setDraft(null); setF(start); setMsg(''); }}>New song</button></>}
        {previous && <button onClick={() => { setDraft(previous); setPrevious(draft); }}>Previous draft</button>}
      </div>
      <p role="status" className="muted">{msg}</p>
      {draft ? <article>
        <input className="title" aria-label="Song title" value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} />
        {draft.sections.map((s, i) => <label key={i} className="part">{s.label}
          <textarea className="verse" rows={s.text.split('\n').length + 1} value={s.text} onChange={e => edit(i, e.target.value)} /></label>)}
        <details><summary>Song details</summary><p className="muted">{[draft.used.languages.join(' + '), draft.used.genre, draft.used.emotion, draft.used.tone, draft.used.flow, draft.used.structure, `${draft.used.lines} lines requested`].join(' · ')}</p><p>{draft.used.subject}</p></details>
      </article> : <p className="empty">A blank page, for now. Describe your idea and your draft appears here.</p>}
    </section>
  </main>);
}
