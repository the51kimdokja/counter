/* Soft ambient pad synthesizer using Web Audio API.
 * Plays a slow, warm chord progression with gentle release,
 * routed through a low-pass filter + feedback delay for space.
 *
 * Usage:
 *   const synth = useAmbientSynth();
 *   synth.start();  // must be called from a user gesture
 *   synth.stop();
 *   synth.isPlaying();
 */
import { useCallback, useEffect, useRef } from "react";

// A tender chord progression in A minor / F major territory
// Each chord is a list of frequencies (Hz)
const CHORDS = [
  [220.0, 261.63, 329.63, 440.0],   // Am (A3 C4 E4 A4)
  [174.61, 220.0, 261.63, 349.23],  // F  (F3 A3 C4 F4)
  [196.0, 246.94, 293.66, 392.0],   // G  (G3 B3 D4 G4)
  [164.81, 220.0, 261.63, 329.63],  // Em (E3 A3 C4 E4)
];

const NOTE_LEN = 5.4;  // seconds per chord
const FADE = 2.6;

export default function useAmbientSynth() {
  const ctxRef = useRef(null);
  const nodesRef = useRef(null);
  const playingRef = useRef(false);
  const timerRef = useRef(null);

  const ensureCtx = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);

    // filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1400;
    filter.Q.value = 0.6;
    filter.connect(master);

    // delay for space
    const delay = ctx.createDelay();
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(wet);
    wet.connect(filter);

    // dry mixer
    const dry = ctx.createGain();
    dry.gain.value = 0.6;
    dry.connect(filter);
    dry.connect(delay);

    nodesRef.current = { master, filter, delay, feedback, wet, dry };
    return ctx;
  }, []);

  const scheduleChord = useCallback((freqs) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { dry } = nodesRef.current;
    const now = ctx.currentTime;
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : i === 1 ? "sine" : "triangle";
      osc.frequency.value = f * (i > 2 ? 1 : 1); // no octave up

      // gentle detune for richness
      osc.detune.value = (Math.random() - 0.5) * 6;

      const g = ctx.createGain();
      g.gain.value = 0;
      // envelope
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(0.13 - i * 0.02, now + 0.9);
      g.gain.linearRampToValueAtTime(0.06, now + NOTE_LEN - 0.6);
      g.gain.linearRampToValueAtTime(0, now + NOTE_LEN + 0.4);

      osc.connect(g).connect(dry);
      osc.start(now);
      osc.stop(now + NOTE_LEN + 0.5);
    });
  }, []);

  const loop = useCallback((idx) => {
    if (!playingRef.current) return;
    scheduleChord(CHORDS[idx % CHORDS.length]);
    timerRef.current = setTimeout(() => loop(idx + 1), NOTE_LEN * 1000);
  }, [scheduleChord]);

  const start = useCallback(async () => {
    const ctx = ensureCtx();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch (e) { /* noop */ }
    }
    if (playingRef.current) return true;
    playingRef.current = true;
    const { master } = nodesRef.current;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.36, now + FADE);
    loop(0);
    return true;
  }, [ensureCtx, loop]);

  const stop = useCallback(() => {
    if (!playingRef.current) return;
    playingRef.current = false;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const ctx = ctxRef.current;
    if (!ctx || !nodesRef.current) return;
    const { master } = nodesRef.current;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.8);
  }, []);

  useEffect(() => {
    return () => {
      stop();
      const ctx = ctxRef.current;
      if (ctx && ctx.close) ctx.close();
    };
  }, [stop]);

  const isPlaying = useCallback(() => playingRef.current, []);

  return { start, stop, isPlaying };
}
