import Link from 'next/link';
export const metadata = { alternates: { canonical: '/' } };

const steps = [['Describe your idea','A memory, a person, one line you can’t shake.'],['Choose your sound','Languages, genre, emotion, flow and length.'],['Shape the draft','Edit any section, then copy or download it.']];
const features = [['Write in your mix','Marathi, Hindi and English, alone or blended in all seven combinations.'],['Direct the music','Genre, emotion, tone and flow shape every request.'],['Set the length','Ask for 4 to 80 lines. The count is checked before you see it.'],['Keep the pen','Every section stays editable after it arrives.']];
const mixes = [['Marathi + Hindi','पावसात थांबलो, तेरा इंतज़ार था'],['Hindi + English','रात की last local में तेरा नाम'],['Marathi + English','मनात अजून तीच old melody'],['All three','स्वप्न मेरा, मनात माझ्या, still alive']];

export default function Home() {
  return (<main>
    <section className="hero">
      <div><h1>Turn your emotions into lyrics.</h1>
        <p>From a fleeting thought to a complete song. Create original lyrics in Marathi, Hindi and English, shaped around your sound.</p>
        <div className="actions"><Link className="btn primary" href="/create">Start writing</Link><Link className="btn" href="#features">Explore features</Link></div></div>
      <figure><figcaption>Preview with example content</figcaption>
        <p className="muted">Hindi, English · Indie · Nostalgic</p><p className="muted">Topic: the last train after a first gig</p>
        <b>Chorus</b><p className="verse">आख़िरी local, खिड़की पे शहर<br />My hands still shaking from the stage<br />जो गाया था, वो साथ चला<br />One more stop before I change</p></figure>
    </section>
    <section id="how"><h2>How it works</h2><ol>{steps.map(([t,d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
    <section id="features"><h2>Made for songwriters</h2><dl>{features.map(([t,d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></section>
    <section><h2>Languages that meet mid-line</h2><p className="muted">Illustrative lines</p><dl>{mixes.map(([t,d]) => <div key={t}><dt>{t}</dt><dd className="verse">{d}</dd></div>)}</dl></section>
    <section className="closing"><h2>Your next song starts with an idea.</h2><Link className="btn primary" href="/create">Create your first lyrics</Link></section>
  </main>);
}
