import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Dicto, CalendLab, TidyBar, Disk, PrivacyBlur, SmartType, CodeSnap } from "./ProjectDemos";

const products = [
  { name: "Dicto", label: "Голосовой ввод", demo: Dicto, url: "https://dicto.me/" },
  { name: "CalendLab", label: "Онлайн-запись", demo: CalendLab, url: "https://calendlab.ru/" },
  { name: "TidyBar", label: "Строка меню Mac", demo: TidyBar, url: "https://tidybar.djangolabs.ru/" },
  { name: "Disk Intelligence", label: "Очистка диска", demo: Disk, url: "https://disk.djangolabs.ru/" },
  { name: "PrivacyBlur", label: "Защита данных", demo: PrivacyBlur, url: "https://privacyblur.co/" },
  { name: "SmartType", label: "Смена раскладки", demo: SmartType, url: "https://smarttype.djangolabs.ru/" },
  { name: "CodeSnap", label: "Скриншоты кода", demo: CodeSnap, url: "https://codeimg.djangolabs.ru/" },
];

export default function ProductsSection() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { demo: Demo, name } = products[active];
  const step = (delta: number) => setActive(current => (current + delta + products.length) % products.length);

  function select(index: number) {
    setActive(index);
    if (window.matchMedia("(max-width: 759px)").matches) {
      section.current?.scrollIntoView({ block: "start" });
    }
  }

  return (
    <section ref={section} id="products" aria-label="Свои продукты">
      <div className="products-bar">
        <h2><span>01</span>Свои продукты</h2>
        <div className="pager">
          <span aria-live="polite">0{active + 1} / 0{products.length}<span className="sr-only"> {name}</span></span>
          <button aria-label="Предыдущий проект" onClick={() => step(-1)}><ArrowLeft /></button>
          <button aria-label="Следующий проект" onClick={() => step(1)}><ArrowRight /></button>
        </div>
      </div>
      <div className="projects">
        <div className="stage" role="group" aria-label={`Демонстрация ${name}`}>
          <div className="demo" key={name}><Demo /></div>
        </div>
        <div className="project-list">
          {products.map(({ name, label, url }, i) => (
            <div className="project" key={name}>
              <button aria-pressed={i === active} onClick={() => select(i)}>
                <strong>{name}</strong><span>{label}</span>
              </button>
              {i === active && (
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Открыть сайт ${name}`}>
                  <ArrowUpRight />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
