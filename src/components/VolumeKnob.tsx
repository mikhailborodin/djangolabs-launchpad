import { useEffect, useRef, type Dispatch, type PointerEvent, type ReactNode, type SetStateAction } from "react";

const sweep = 270;
const clamp = (n: number) => Math.max(0, Math.min(100, n));

type Drag = {
  pointer: number;
  x: number;
  y: number;
  radius: number;
  centerX: number;
  centerY: number;
  circular: boolean;
  value: number;
};

type Props = {
  value: number;
  onChange: Dispatch<SetStateAction<number>>;
  children: ReactNode;
};

export default function VolumeKnob({ value, onChange, children }: Props) {
  const knob = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  useEffect(() => {
    const control = knob.current!;
    function wheel(event: WheelEvent) {
      // Do not intercept page scrolling until the user selects the dial.
      if (document.activeElement !== control || !event.deltaY || event.ctrlKey || drag.current) return;
      event.preventDefault();
      const step = Math.sign(event.deltaY) * 3;
      onChange(current => clamp(current - step));
    }
    control.addEventListener("wheel", wheel, { passive: false });
    return () => control.removeEventListener("wheel", wheel);
  }, [onChange]);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || drag.current) return;
    const dial = event.currentTarget;
    dial.focus({ preventScroll: true });
    dial.setPointerCapture(event.pointerId);
    const { left, top, width, height } = dial.getBoundingClientRect();
    const x = event.clientX - left - width / 2;
    const y = event.clientY - top - height / 2;
    const radius = (width + height) / 4;
    drag.current = {
      pointer: event.pointerId, x, y, radius, value,
      centerX: left + width / 2, centerY: top + height / 2,
      circular: Math.hypot(x, y) > radius * .5,
    };
    dial.dataset.turning = "";
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (state?.pointer !== event.pointerId) return;
    const x = event.clientX - state.centerX;
    const y = event.clientY - state.centerY;
    if (state.circular) {
      // Use the signed angle between consecutive vectors so crossing 12 o'clock
      // never jumps from full volume to silence. Ignore the unstable centre.
      const deadZone = state.radius * .22;
      if (Math.min(Math.hypot(state.x, state.y), Math.hypot(x, y)) > deadZone) {
        const angle = Math.atan2(state.x * y - state.y * x, state.x * x + state.y * y);
        state.value += angle * 180 / Math.PI * 100 / sweep;
      }
    } else {
      state.value += ((x - state.x) - (y - state.y)) * 100 / Math.max(120, state.radius * 3);
    }
    state.x = x;
    state.y = y;
    state.value = clamp(state.value);
    onChange(Math.round(state.value));
  }

  function stop(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerId !== drag.current?.pointer) return;
    drag.current = null;
    delete event.currentTarget.dataset.turning;
  }

  return (
    <div ref={knob} className="pad-knob" role="slider" tabIndex={0}
      title="Поверните регулятор или потяните вверх и вниз"
      aria-label="Громкость" aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={value} aria-valuetext={`${value}%`}
      onPointerDown={start} onPointerMove={move}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
      onKeyDown={event => {
        const values: Record<string, number> = {
          ArrowUp: value + 1, ArrowRight: value + 1, ArrowDown: value - 1, ArrowLeft: value - 1,
          PageUp: value + 10, PageDown: value - 10, Home: 0, End: 100,
        };
        if (!(event.key in values)) return;
        event.preventDefault();
        onChange(clamp(values[event.key]));
      }}>
      {children}
      <div><span style={{ transform: `rotate(${(value / 100 - .5) * sweep}deg)` }} /></div>
    </div>
  );
}
