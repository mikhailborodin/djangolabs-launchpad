import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Macropad from "../components/Macropad";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("responds to keyboard activation and releases keys independently", () => {
  vi.useFakeTimers();
  try {
    render(<Macropad />);
    const command = screen.getByRole("button", { name: "Command" });
    const code = screen.getByRole("button", { name: "Код" });
    fireEvent.click(command, { detail: 0 });
    expect(command).toHaveAttribute("data-down");
    expect(code).not.toHaveAttribute("data-down");
    vi.advanceTimersByTime(90);
    fireEvent.click(code, { detail: 0 });
    vi.advanceTimersByTime(60);
    expect(command).not.toHaveAttribute("data-down");
    expect(code).toHaveAttribute("data-down");
    vi.runAllTimers();
    expect(code).not.toHaveAttribute("data-down");
  } finally {
    vi.useRealTimers();
  }
});

it("scales the wave from silence to full amplitude and clamps the dial", () => {
  vi.spyOn(performance, "now").mockReturnValue(1000);
  const { container } = render(<Macropad />);
  const knob = screen.getByRole("slider", { name: "Громкость" });
  const waveform = () => container.querySelector(".pad-display path")!.getAttribute("d")!;
  const height = () => Math.max(...[...waveform().matchAll(/v([\d.]+)/g)].map(match => Number(match[1])));
  const initial = height();
  expect(knob).toHaveAttribute("aria-valuenow", "60");
  fireEvent.keyDown(knob, { key: "Home" });
  fireEvent.keyDown(knob, { key: "ArrowDown" });
  expect(knob).toHaveAttribute("aria-valuenow", "0");
  expect(height()).toBeCloseTo(.1);
  fireEvent.keyDown(knob, { key: "End" });
  fireEvent.keyDown(knob, { key: "ArrowRight" });
  expect(knob).toHaveAttribute("aria-valuenow", "100");
  expect(height()).toBeGreaterThan(initial);
});

it("uses the wheel only after the volume control gets focus", () => {
  render(<Macropad />);
  const knob = screen.getByRole("slider", { name: "Громкость" });
  fireEvent.wheel(knob, { deltaY: 100 });
  expect(knob).toHaveAttribute("aria-valuenow", "60");
  knob.focus();
  fireEvent.wheel(knob, { deltaY: -100 });
  expect(knob).toHaveAttribute("aria-valuenow", "63");
});

it("plays one downstroke and one return per press at the dial volume", async () => {
  const output = { gain: { value: 0 }, connect: vi.fn() };
  const start = vi.fn();
  const close = vi.fn();
  const fetchSample = vi.fn(async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
  vi.stubGlobal("fetch", fetchSample);
  vi.stubGlobal("AudioContext", class {
    state = "running";
    currentTime = 1;
    createGain = () => output;
    createBufferSource = () => ({ playbackRate: { value: 1 }, connect: vi.fn(), start });
    decodeAudioData = async () => ({});
    close = close;
  });

  const { unmount } = render(<Macropad />);
  const knob = screen.getByRole("slider", { name: "Громкость" });
  const key = screen.getByRole("button", { name: "Код" });
  fireEvent.keyDown(knob, { key: "Home" });
  fireEvent.click(key, { detail: 0 });
  expect(fetchSample).not.toHaveBeenCalled();

  fireEvent.keyDown(knob, { key: "End" });
  fireEvent.keyDown(key, { key: "Enter" });
  fireEvent.keyDown(key, { key: "Enter", repeat: true });
  await vi.waitFor(() => expect(start).toHaveBeenCalledTimes(1));
  expect(output.gain.value).toBe(1);
  fireEvent.keyUp(key, { key: "Enter" });
  await vi.waitFor(() => expect(start).toHaveBeenCalledTimes(2));
  expect(start.mock.calls[1][0]).toBeGreaterThan(start.mock.calls[0][0]);

  fireEvent.keyDown(knob, { key: "PageDown" });
  expect(output.gain.value).toBeCloseTo(.9);
  fireEvent.click(key, { detail: 0 });
  await vi.waitFor(() => expect(start).toHaveBeenCalledTimes(4));
  expect(fetchSample).toHaveBeenCalledTimes(2);
  fireEvent.keyDown(knob, { key: "Home" });
  expect(output.gain.value).toBe(0);
  unmount();
  expect(close).toHaveBeenCalledOnce();
});
