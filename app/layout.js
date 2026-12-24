import './globals.css';
export const metadata = {
  title: 'LyricsGen: songwriting studio in Marathi, Hindi and English',
  description: 'Direct original song lyrics by subject, language mix, genre, mood and length.',
  openGraph: { title: 'LyricsGen', description: 'Write songs in Marathi, Hindi and English.', type: 'website' },
};
export default function Layout({ children }) {
  return (<html lang="en"><head>
    <link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;700&display=swap" rel="stylesheet" />
  </head><body>{children}</body></html>);
}
