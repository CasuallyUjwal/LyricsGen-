import './globals.css';
import Link from 'next/link';

const description = 'AI lyrics generator for Marathi, Hindi and English songwriting. Set genre, emotion and length, then edit your draft.';
export const metadata = {
  metadataBase: new URL('https://lyrics-gen-kappa.vercel.app'),
  title: { default: 'LyricsGen: Marathi, Hindi and English lyrics generator', template: '%s | LyricsGen' },
  description,
  openGraph: { title: 'LyricsGen', description, type: 'website', siteName: 'LyricsGen' },
};
const theme = "try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}";
const toggle = "var d=document.documentElement,c=d.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'),n=c==='dark'?'light':'dark';d.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}";

export default function Layout({ children }) {
  return (<html lang="en" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{ __html: theme }} />
    <link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;700&family=Tiro+Devanagari+Marathi&display=swap" rel="stylesheet" />
  </head><body>
    <header>
      <Link href="/" className="brand">LyricsGen</Link>
      <nav><Link href="/#how">How it works</Link><Link href="/create">Create lyrics</Link>
        <span dangerouslySetInnerHTML={{ __html: `<button type="button" aria-label="Switch colour theme" onclick="${toggle}">Theme</button>` }} /></nav>
    </header>
    {children}
    <footer><span className="brand">LyricsGen</span><Link href="/create">Create lyrics</Link><Link href="/#features">Features</Link><span>© 2026 LyricsGen</span></footer>
  </body></html>);
}
