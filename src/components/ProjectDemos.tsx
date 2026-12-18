import { useEffect, useState } from "react";
import { ArrowLeftRight, BatteryFull, Cloud, Lock, Pause, Play, Search, Square, Wifi } from "lucide-react";
import "./demos.css";

function TrafficLights() {
  return <div className="lights" aria-hidden="true"><i /><i /><i /></div>;
}

const wave = [2,3,6,3,8,13,6,18,11,28,48,32,64,94,73,46,29,12,19,36,47,31,18,28,33,52,81,98,76,57,35,29,16,13,8,12,23,39,30,17,24,29,48,60,45,29,22,7,11,23,27,18,12,22,15,9,6,12,8,3,6,4,2,3,2];
const pad = (n: number) => String(n).padStart(2, "0");

export function Dicto() {
  const [playing, setPlaying] = useState(true);
  const [seconds, setSeconds] = useState(756);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setSeconds(s => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [playing]);
  return (
    <div className="demo-window recorder">
      <TrafficLights />
      <div className="clock">{pad(Math.floor(seconds / 3600))}:{pad(Math.floor(seconds / 60) % 60)}:{pad(seconds % 60)}</div>
      <div className={playing ? "wave running" : "wave"} aria-hidden="true">
        {wave.map((value, i) => <i key={i} style={{ height: value + "%", animationDelay: -i * .17 + "s" }} />)}
      </div>
      <div className="transport">
        <button aria-label="Остановить и сбросить таймер" onClick={() => { setPlaying(false); setSeconds(0); }}><Square /></button>
        <button aria-label={playing ? "Пауза" : "Старт"} onClick={() => setPlaying(!playing)}>{playing ? <Pause /> : <Play />}</button>
      </div>
    </div>
  );
}

export function CalendLab() {
  const [day, setDay] = useState(20);
  const [time, setTime] = useState("10:00");
  const [confirmed, setConfirmed] = useState(false);
  return (
    <div className="demo-window calendar">
      <TrafficLights />
      <div className="calendar-grid">
        <div>
          <b>Март · {day}</b>
          <div className="days">
            {["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(d => <span key={d}>{d}</span>)}
            {Array.from({ length: 31 }, (_, i) => (
              <button key={i} aria-label={`${i + 1} марта`} aria-pressed={day === i + 1}
                onClick={() => { setDay(i + 1); setConfirmed(false); }}>{i + 1}</button>
            ))}
          </div>
        </div>
        <div className="slots">
          <b>Время записи</b>
          {["10:00","12:00","14:00","16:00"].map(slot => (
            <button key={slot} aria-pressed={time === slot} onClick={() => { setTime(slot); setConfirmed(false); }}>{slot}</button>
          ))}
          <button className="confirm" onClick={() => setConfirmed(!confirmed)}>
            {confirmed ? `Демо · ${day} марта, ${time} ✓` : "Выбрать время"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function TidyBar() {
  const [hidden, setHidden] = useState(true);
  const [gap, setGap] = useState(12);
  return (
    <>
      <div className="mac-bar" style={{ gap: gap + "cqw" }}>
        {!hidden && <><Cloud /><Wifi /></>}
        <BatteryFull /><Search /><span>15:30</span>
      </div>
      <div className="frost tidy">
        <button role="switch" aria-checked={hidden} onClick={() => setHidden(!hidden)}>Скрыть лишние иконки</button>
        <input type="range" aria-label="Расстояние между иконками" min="2" max="13" value={gap} onChange={e => setGap(Number(e.target.value))} />
      </div>
    </>
  );
}

export function Disk() {
  const [clean, setClean] = useState(false);
  return (
    <div className="demo-window disk">
      <TrafficLights />
      <div className="disk-body">
        <div className="disk-chart"><strong>42 ГБ</strong>{clean ? "освобождено" : "можно очистить"}</div>
        <div>
          {["Кэш · 18 ГБ", "Xcode · 14 ГБ", "Логи · 10 ГБ"].map((item, i) => (
            <div key={item}>{item}<div className="meter"><i style={{ width: clean ? 0 : (96 - 20 * i) + "%" }} /></div></div>
          ))}
          <button onClick={() => setClean(!clean)}>{clean ? "Повторить" : "Очистить"}</button>
        </div>
      </div>
    </div>
  );
}

export function PrivacyBlur() {
  const [hidden, setHidden] = useState(true);
  return (
    <div className="demo-window chat">
      <TrafficLights />
      <button role="switch" aria-checked={hidden} onClick={() => setHidden(!hidden)}>Скрыть 3 области</button>
      <p><span>Ссылка на встречу</span></p>
      <p><span>Код входа 92745</span></p>
      <p><Lock size="1em" /><span>mike@example.org</span></p>
    </div>
  );
}

export function SmartType() {
  const [ru, setRu] = useState(true);
  return (
    <div className="frost type-demo">
      <p><span>{ru ? "Ghbdtn" : "Руддщ"} → </span>{ru ? "Привет" : "Hello"}</p>
      <div>
        <button aria-pressed={!ru} onClick={() => setRu(false)}>EN</button>
        <button aria-label="Сменить раскладку" onClick={() => setRu(!ru)}><ArrowLeftRight /></button>
        <button aria-pressed={ru} onClick={() => setRu(true)}>RU</button>
        <i />
      </div>
    </div>
  );
}

export function CodeSnap() {
  const [dark, setDark] = useState(true);
  return (
    <div className="demo-window snap" data-dark={dark}>
      <TrafficLights />
      <pre><code><b>def</b> <em>greet</em>(name):{"\n    "}<b>return</b> <span>{'f"Привет, {name}!"'}</span>{"\n\n"}<em>greet</em>(<span>"DjangoLabs"</span>)</code></pre>
      <div role="group" aria-label="Тема скриншота">
        <button aria-pressed={dark} onClick={() => setDark(true)}>Тёмная</button>
        <button aria-pressed={!dark} onClick={() => setDark(false)}>Светлая</button>
      </div>
    </div>
  );
}
