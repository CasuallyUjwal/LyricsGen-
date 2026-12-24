const list = s => s.split(',');
export const LANGS = ['Marathi','Hindi','English'];
export const OPTIONS = {
  genre: list('Pop,Hip-Hop,Rap,Trap,R&B,Indie,Rock,Alternative,EDM,Lo-fi,Classical,Folk,Acoustic,Jazz,Soul,Devotional,Bollywood,Regional,Marathi Hip-Hop,Experimental'),
  emotion: list('Hopeful,Happy,Sad,Melancholic,Romantic,Nostalgic,Angry,Aggressive,Peaceful,Emotional,Confident,Inspirational,Mysterious,Dark,Dreamy,Euphoric'),
  tone: list('Conversational,Poetic,Deep and meaningful,Raw and authentic,Philosophical,Cinematic,Intimate,Playful,Sarcastic,Storytelling,Commercial,Underground'),
  flow: list('Smooth,Slow and melodic,Fast-paced,Aggressive,Rhythmic rap,Conversational,Syncopated,Freestyle-inspired,Rhyming-heavy,Minimal rhyming'),
  structure: list('Complete song,Verse,Chorus,Hook,Bridge,Intro,Outro'),
  script: list('Devanagari for Marathi and Hindi,Roman for everything'),
};

