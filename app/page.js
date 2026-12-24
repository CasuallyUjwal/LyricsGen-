'use client';
import { useState } from 'react';
import { LANGS, OPTIONS } from '../lib/options';

const LABELS = { genre:'Genre', emotion:'Emotion', tone:'Tone', flow:'Flow', structure:'Structure', script:'Script' };
const start = { subject:'', languages:['Hindi'], dominant:'balanced', lines:16, notes:'',
  ...Object.fromEntries(Object.entries(OPTIONS).map(([k,v]) => [k, v[0]])) };

export default function Studio() {
  const [f, setF] = useState(start);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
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
      setTitle(d.title);
      setBody(d.sections.map(s => `[${s.label}]\n${s.lines.join('\n')}`).join('\n\n'));
      setHistory(h => [...d.sections.map(s => s.lines[0]), ...h].slice(0, 12));
      setMsg('');
    } catch (err) { setMsg(err.message || 'Generation failed.'); }
    finally { setBusy(false); }
  }
  const select = k => (<label key={k}>{LABELS[k]}
    <select value={f[k]} onChange={e => set(k, e.target.value)}>{OPTIONS[k].map(o => <option key={o}>{o}</option>)}</select></label>);
  const copy = () => navigator.clipboard.writeText(`${title}\n\n${body}`).then(() => setMsg('Copied'), () => setMsg('Could not copy.'));
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([`${title}\n\n${body}`], { type:'text/plain' }));
    a.download = 'lyrics.txt'; a.click(); URL.revokeObjectURL(a.href);
  };

  return (<main>
    <form onSubmit={generate}>
      <h1>LyricsGen</h1>
      <label>What is the song about?
        <textarea rows="3" maxLength="300" value={f.subject} onChange={e => set('subject', e.target.value)} placeholder="The last local train home after a first gig" /></label>
      <fieldset><legend>Languages</legend>{LANGS.map(l =>
        <button type="button" key={l} aria-pressed={f.languages.includes(l)} onClick={() => toggle(l)}>{l}</button>)}</fieldset>
      {f.languages.length > 1 && <label>Lead language
        <select value={f.dominant} onChange={e => set('dominant', e.target.value)}>
          <option value="balanced">Balanced</option>{f.languages.map(l => <option key={l}>{l}</option>)}</select></label>}
      <div className="grid">{['genre','emotion','structure'].map(select)}
        <label>Lines<input type="number" min="4" max="80" value={f.lines} onChange={e => set('lines', Number(e.target.value))} /></label></div>
      <details><summary>Advanced settings</summary>
        <div className="grid">{['tone','flow','script'].map(select)}</div>
        <label>Custom instructions<textarea rows="3" maxLength="600" value={f.notes} onChange={e => set('notes', e.target.value)} placeholder="Clean language, first person, mention the rain" /></label>
      </details>
      <button className="primary" disabled={busy}>{busy ? 'Writing…' : 'Generate lyrics'}</button>
    </form>
    <section aria-label="Lyrics editor">
      <p role="status">{msg}</p>
      {body ? <>
        <input className="title" aria-label="Song title" value={title} onChange={e => setTitle(e.target.value)} />
        <p className="meta">{f.languages.join(', ')}. {f.genre}, {f.emotion.toLowerCase()}.</p>
        <textarea className="sheet" aria-label="Lyrics" value={body} onChange={e => setBody(e.target.value)} />
        <div className="actions"><button onClick={generate} disabled={busy}>Regenerate</button><button onClick={copy}>Copy</button>
          <button onClick={download}>Download</button><button onClick={() => { setBody(''); setF(start); }}>New song</button></div>
      </> : <p className="empty">Your lyrics will appear here, ready to edit.</p>}
    </section>
  </main>);
}
