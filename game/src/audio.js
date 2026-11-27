// All sound is synthesised with WebAudio: no audio files, no network. The context
// is created on the first user gesture (browsers forbid sound before one), and every
// effect is a short oscillator / noise burst. Music is a tiny looping bass-and-pluck
// line scheduled ahead of time, in an autumnal major key.
export function createAudio() {
  let context = null;
  let master = null;
  let musicTimer = null;
  let muted = false;
  let beat = 0;

  // A cheerful little run: bass notes with a plucked melody above them.
  const BASS = [110, 110, 130.81, 98, 110, 110, 146.83, 130.81];
  const MELODY = [440, 523.25, 659.25, 523.25, 587.33, 659.25, 783.99, 659.25];

  function ensure() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, duration, type, volume, when = 0, slideTo = 0) {
    if (!context || muted) return;
    const start = context.currentTime + when;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  }

  function noise(duration, volume, when = 0, lowpass = 1200) {
    if (!context || muted) return;
    const start = context.currentTime + when;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  function scheduleMusic() {
    if (!context || muted) return;
    const step = 0.22;
    const bass = BASS[beat % BASS.length];
    const note = MELODY[beat % MELODY.length];
    tone(bass, step * 0.9, 'triangle', 0.16, 0);
    if (beat % 2 === 0) tone(note, step * 0.8, 'square', 0.05, 0);
    beat += 1;
    musicTimer = window.setTimeout(scheduleMusic, step * 1000);
  }

  return {
    /** Call from any user gesture so later sounds are allowed. */
    unlock() {
      ensure();
    },
    startMusic() {
      if (!ensure() || musicTimer !== null) return;
      beat = 0;
      scheduleMusic();
    },
    stopMusic() {
      if (musicTimer !== null) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      }
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(280, 0.16, 'sine', 0.22, 0, 620);
    },
    land() {
      noise(0.07, 0.12, 0, 500);
    },
    pickup() {
      tone(880, 0.09, 'sine', 0.2, 0);
      tone(1318, 0.12, 'sine', 0.18, 0.07);
    },
    pie() {
      tone(659, 0.1, 'sine', 0.2, 0);
      tone(880, 0.1, 'sine', 0.2, 0.08);
      tone(1174, 0.18, 'sine', 0.2, 0.16);
    },
    stumble() {
      noise(0.18, 0.3, 0, 900);
      tone(160, 0.25, 'sawtooth', 0.2, 0, 70);
    },
    hide() {
      noise(0.25, 0.14, 0, 2500);
      tone(523, 0.1, 'sine', 0.12, 0.1);
    },
    gobble() {
      // Three quick descending clucks, like a turkey sounding the alarm.
      tone(420, 0.07, 'square', 0.14, 0, 300);
      tone(380, 0.07, 'square', 0.14, 0.09, 270);
      tone(340, 0.1, 'square', 0.14, 0.18, 240);
    },
    farmerYell() {
      tone(220, 0.3, 'sawtooth', 0.16, 0, 330);
      tone(180, 0.3, 'sawtooth', 0.14, 0.12, 260);
    },
    caught() {
      tone(392, 0.22, 'sawtooth', 0.2, 0, 196);
      tone(311, 0.22, 'sawtooth', 0.2, 0.2, 155);
      tone(233, 0.5, 'sawtooth', 0.22, 0.4, 110);
      noise(0.4, 0.2, 0.1, 700);
    },
    escaped() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => tone(freq, 0.28, 'triangle', 0.22, i * 0.13));
      tone(1318, 0.5, 'triangle', 0.2, 0.55);
    },
  };
}
