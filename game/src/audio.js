// Tiny WebAudio sound palette. Context starts only after a real player gesture.
let context = null;
let muted = false;

export function startAudio() {
  if (!context) context = new AudioContext();
  if (context.state === 'suspended') context.resume();
}

export function setMuted(value) { muted = value; }

export function tone(frequency, duration, type = 'sine', volume = .08, slide = 0) {
  if (muted || !context) return;
  const now = context.currentTime;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), now + duration);
  gain.gain.setValueAtTime(.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + .025);
  gain.gain.exponentialRampToValueAtTime(.001, now + duration);
  osc.connect(gain).connect(context.destination);
  osc.start(now);
  osc.stop(now + duration + .03);
}

export function sound(name) {
  if (!context || muted) return;
  if (name === 'cast') tone(390,.35,'sine',.07,-230);
  if (name === 'splash') { tone(180,.28,'triangle',.1,-110); tone(520,.12,'sine',.035,-330); }
  if (name === 'bite') { tone(620,.13,'sine',.09,240); setTimeout(() => tone(880,.22,'sine',.065,100),105); }
  if (name === 'reel') tone(720 + Math.random()*90,.055,'square',.018,-110);
  if (name === 'strain') tone(125,.28,'sawtooth',.035,-45);
  if (name === 'catch') { [523,659,784,1047].forEach((n,i) => setTimeout(() => tone(n,.28,'sine',.075),i*95)); }
  if (name === 'coin') { tone(980,.1,'sine',.06,260); setTimeout(() => tone(1320,.14,'sine',.05,120),90); }
}
