import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, CodeXml, Command } from "lucide-react";
import { useKeySounds } from "@/hooks/useKeySounds";
import VolumeKnob from "./VolumeKnob";
import "./macropad.css";

// The top face is at z=0. Connect its perimeter to the base with vertical
// panels. Dimensions are in hundredths of the square viewport (cqw).
function walls(width: number, height: number, radius: number, depth: number, segments = 8) {
  const panels = [];
  const arc = Math.PI / (2 * segments);
  for (let side = 0; side < 4; side++) {
    const angle = side * Math.PI / 2;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const x = width / 2 - radius;
    const y = height / 2 - radius;
    const straight = 2 * (side % 2 ? y : x);
    const add = (a: number, left: number, top: number, length: number) => {
      // Slight overlap prevents subpixel seams on the curved edges.
      const style = {
        width: (length + .22) + "cqw",
        height: depth + "cqw",
        transform: `translate3d(${left - length / 2}cqw,${top}cqw,0) rotateZ(${a}rad) rotateX(-90deg)`,
        "--light": Math.round(100 * Math.max(0, Math.sin(a) * .9 - Math.cos(a) * .4)) + "%",
      } as CSSProperties;
      panels.push(<i key={panels.length} style={style} />);
    };
    if (straight > 0) add(angle, -dy * width / 2, dx * height / 2, straight);
    for (let part = 0; part < segments; part++) {
      const a = angle + (part + .5) * arc;
      add(a, -x * (dx + dy) - radius * Math.sin(a), y * (dx - dy) + radius * Math.cos(a),
        2 * radius * Math.tan(arc / 2));
    }
  }
  return <span className="pad-walls" aria-hidden="true">{panels}</span>;
}

const caseWalls = walls(70, 74, 7, 16);
const capWalls = walls(20, 26, 3.4, 10);
const dialWalls = walls(19, 19, 9.5, 7, 24);
const keys = [
  { icon: Command, name: "Command", color: "silver", pitch: 1.03 },
  { icon: CodeXml, name: "Код", color: "graphite", pitch: 1.09 },
  { icon: ArrowUpRight, name: "Стрелка", color: "orange", pitch: 0.93 },
];

function Waveform({ pulse, volume }: { pulse: React.RefObject<number[]>; volume: number }) {
  const level = useRef(volume);
  const refresh = useRef<() => void>();
  useEffect(() => {
    level.current = volume;
    refresh.current?.();
  }, [volume]);

  const wave = useRef<SVGPathElement>(null);
  useEffect(() => {
    const path = wave.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let last = 0;
    function draw(now: number) {
      if (now - last >= 32 || !last) {
        last = now;
        const t = reduce.matches ? 0 : now / 1000;
        let d = "";
        for (let i = 0; i < 21; i++) {
          const distance = i - 10 - 3 * Math.sin(t * 2.5);
          const envelope = Math.exp(-distance * distance / 34);
          const signal = Math.sin(i * 1.16 + t * 5) * Math.cos(i * .34 - t * 3.4);
          let h = envelope * (2 + Math.abs(signal) * 23);
          pulse.current?.forEach((start, index) => {
            const offset = i - 3 - index * 7;
            const age = (now - start) / 1000 - Math.abs(offset) * .024;
            if (age >= 0 && age < .65) h += 38 * Math.sin(age * 12) ** 2 * Math.exp(-5 * age);
          });
          h = Math.min(26, h) * level.current / 100;
          d += `M${i * 9 + 5},${30 - h}v${2 * h + .1}`;
        }
        path.setAttribute("d", d);
      }
      if (visible && !reduce.matches && level.current > 0) frame = requestAnimationFrame(draw);
    }
    function update() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    }
    refresh.current = update;
    update();
    const observer = window.IntersectionObserver && new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer?.observe(path.ownerSVGElement!);
    reduce.addEventListener("change", update);
    return () => {
      refresh.current = undefined;
      observer?.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener("change", update);
    };
  }, [pulse]);

  return <svg viewBox="0 0 190 60" aria-hidden="true"><path ref={wave} stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" /></svg>;
}

export default function Macropad() {
  const [volume, setVolume] = useState(60);
  const sounds = useKeySounds(volume);
  const frame = useRef<HTMLDivElement>(null);
  const pulse = useRef(keys.map(() => -Infinity));
  const releases = useRef<number[]>([]);

  useEffect(() => {
    const viewport = frame.current!;
    const hero = viewport.parentElement!;
    const timers = releases.current;
    const clamp = (n: number) => Math.max(-1, Math.min(1, n));
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || viewport.querySelector("[data-turning]")) return;
      const rect = viewport.getBoundingClientRect();
      const x = clamp((event.clientX - rect.left - rect.width / 2) / rect.width * 1.75);
      const y = clamp((event.clientY - rect.top) * 2 / rect.height - 1);
      viewport.style.setProperty("--tilt-x", -y * 10 + "deg");
      viewport.style.setProperty("--tilt-y", x * 13 + "deg");
    }
    function reset() {
      viewport.style.removeProperty("--tilt-x");
      viewport.style.removeProperty("--tilt-y");
    }
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      timers.forEach(clearTimeout);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);

  function press(button: HTMLButtonElement, index: number, id: string) {
    sounds.down(id, keys[index].pitch);
    pulse.current[index] = performance.now();
    // Keep a quick tap visible. Native :active takes over for longer presses.
    window.clearTimeout(releases.current[index]);
    button.dataset.down = "";
    releases.current[index] = window.setTimeout(() => delete button.dataset.down, 130);
  }

  return (
    <div className="macropad" ref={frame} role="group" aria-label="Интерактивная клавиатура">
      <div className="pad-body">
        {caseWalls}
        <div className="pad-face" aria-hidden="true">
          <i /><i /><i /><i />
          <div className="pad-display">
            <Waveform pulse={pulse} volume={volume} />
            <span>{volume}%</span>
          </div>
        </div>
        <VolumeKnob value={volume} onChange={setVolume}>{dialWalls}</VolumeKnob>
        {keys.map(({ icon: Icon, name, color }, i) => (
          <button className={`pad-key ${color}`} key={name} aria-label={name}
            onPointerDown={event => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              press(event.currentTarget, i, "pointer-" + event.pointerId);
            }}
            onPointerUp={event => sounds.up("pointer-" + event.pointerId)}
            onPointerCancel={event => sounds.up("pointer-" + event.pointerId)}
            onLostPointerCapture={event => sounds.up("pointer-" + event.pointerId)}
            onKeyDown={event => {
              if (event.key !== " " && event.key !== "Enter") return;
              event.preventDefault();
              if (!event.repeat) press(event.currentTarget, i, name);
            }}
            onKeyUp={event => {
              if (event.key !== " " && event.key !== "Enter") return;
              event.preventDefault();
              sounds.up(name);
            }}
            onBlur={() => sounds.up(name)}
            onClick={event => {
              if (event.detail !== 0) return;
              press(event.currentTarget, i, name);
              sounds.up(name);
            }}>
            <span className="pad-cap">{capWalls}<span><Icon /></span></span>
          </button>
        ))}
      </div>
    </div>
  );
}
