import { useEffect, useRef, useState } from "react";
export default function Sound() {
  const [playing, setPlaying] = useState(false),
    audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!playing) return;
    const ctx = audio.current!;
    function chirp() {
      const base = 1700 + Math.random() * 700;
      for (let j = 0; j < 3; j++) {
        const t = ctx.currentTime + j * 0.185,
          osc = ctx.createOscillator(),
          volume = ctx.createGain();
        osc.frequency.setValueAtTime(base + j * 90, t);
        osc.frequency.exponentialRampToValueAtTime(base * 1.42, t + 0.08);
        osc.frequency.exponentialRampToValueAtTime(base * 0.95, t + 0.15);
        volume.gain.setValueAtTime(0, t);
        volume.gain.linearRampToValueAtTime(0.024, t + 0.04);
        volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        osc.connect(volume).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      }
    }
    chirp();
    const id = setInterval(chirp, 4700);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  return (
    <button
      className="sound"
      aria-label="Birdsong"
      aria-pressed={playing}
      onClick={() => {
        const context = (audio.current ??= new AudioContext());
        if (playing) context.suspend();
        else context.resume();
        setPlaying(!playing);
      }}
    >
      <span>
        {[6, 13, 21, 10, 16, 7].map((height, i) => (
          <i key={i} style={{ height, animationDelay: `${i * 0.13}s` }} />
        ))}
      </span>
      Sound {playing ? "on" : "off"}
    </button>
  );
}
