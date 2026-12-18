import { useEffect, useRef } from "react";
import downUrl from "@/assets/switch/down.wav";
import upUrl from "@/assets/switch/up.wav";

async function load(context: AudioContext, url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Missing switch sound: ${url}`);
  return context.decodeAudioData(await response.arrayBuffer());
}

function createPlayer(volume: number) {
  const context = new AudioContext({ latencyHint: "interactive" });
  const output = context.createGain();
  output.gain.value = volume / 100;
  output.connect(context.destination);
  const samples = Promise.all([load(context, downUrl), load(context, upUrl)]).catch(() => null);

  function play(buffer: AudioBuffer, rate: number, when: number) {
    if (context.state === "closed" || !output.gain.value) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    source.connect(output);
    source.start(when);
  }

  function resume() {
    if (context.state !== "running") void context.resume().catch(() => {});
  }

  function press(pitch: number) {
    resume();
    // Keep the downstroke and return matched, with a little variation between taps.
    const rate = pitch * (0.98 + Math.random() * 0.04);
    let start = 0;
    samples.then(buffers => {
      if (!buffers) return;
      start = context.currentTime;
      play(buffers[0], rate, start);
    });
    return () => {
      // On mobile the first allowed audio gesture can be touch release.
      resume();
      samples.then(buffers => {
        if (buffers) play(buffers[1], rate, Math.max(start + 0.085, context.currentTime));
      });
    };
  }

  return { output, press, close: () => context.close() };
}

export function useKeySounds(volume: number) {
  const player = useRef<ReturnType<typeof createPlayer> | null>(null);
  const held = useRef(new Map<string, () => void>());

  useEffect(() => {
    if (player.current) player.current.output.gain.value = volume / 100;
  }, [volume]);

  useEffect(() => {
    const active = held.current;
    const clear = () => active.clear();
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("blur", clear);
      clear();
      void player.current?.close();
      player.current = null;
    };
  }, []);

  function down(id: string, pitch: number) {
    if (!volume || !window.AudioContext || held.current.has(id)) return;
    try {
      player.current ??= createPlayer(volume);
      held.current.set(id, player.current.press(pitch));
    } catch {
      // Audio can be disabled in an embedded browser. Keep the controls responsive.
    }
  }

  function up(id: string) {
    held.current.get(id)?.();
    held.current.delete(id);
  }

  return { down, up };
}
