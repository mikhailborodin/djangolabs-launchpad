import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpRight, Menu, X } from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import BookingModal from "@/components/BookingModal";
import ProductsSection from "@/components/ProductsSection";
import Macropad from "@/components/Macropad";
import enterKey from "@/assets/return.webp";
import "./studio.css";

const bookingUrl = "https://calendlab.ru/c/admin-2/zvonok-s-mikhailom-borodinym-na-25-minut";

const services = [
  ["Запуск продукта", "Спроектируем интерфейс, соберём первую версию и подготовим её к запуску."],
  ["Развитие сервиса", "Найдём узкие места в работе сервиса, ускорим бэкенд и добавим функции, которые нужны пользователям."],
  ["Интеграции и API", "Свяжем продукт с CRM, платёжными системами и календарями. Разработаем API для партнёров и приложений."],
];

function Brand() {
  return <a className="brand" href="#top"><span aria-hidden="true" />DjangoLabs</a>;
}

function Header({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="masthead" onKeyDown={e => { if (e.key === "Escape") setOpen(false); }}>
      <Brand />
      <button className="menu-toggle" aria-label="Меню" aria-expanded={open}
        aria-controls="navigation" onClick={() => setOpen(!open)}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="navigation" className={open ? "expanded" : ""} onClick={() => setOpen(false)}>
        <a href="#products">Продукты</a>
        <a href="#services">Услуги</a>
        <a href="#about">Студия</a>
      </nav>
      <button className="pill" onClick={() => { setOpen(false); onBook(); }}>
        Обсудить проект <ArrowUpRight />
      </button>
    </header>
  );
}

function Services() {
  return (
    <section className="studio-split" id="services">
      <h2><span>02</span>Чем поможем</h2>
      <Accordion.Root type="single" collapsible defaultValue={services[0][0]}>
        {services.map(([title, description]) => (
          <Accordion.Item key={title} className="service" value={title}>
            <Accordion.Header><Accordion.Trigger>{title}</Accordion.Trigger></Accordion.Header>
            <Accordion.Content><p>{description}</p></Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </section>
  );
}

export default function Index() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const book = () => setBookingOpen(true);

  return (
    <div className="studio" id="top">
      <div className="studio-wrap">
        <Header onBook={book} />
        <main>
          <section className="intro">
            <h1>Разработаем<br />и запустим<br />ваш продукт<span>.</span></h1>
            <p>Создаём веб-сервисы на Django и&nbsp;приложения для iOS и macOS. На&nbsp;первом звонке обсудим сроки&nbsp;и&nbsp;бюджет.</p>
            <div className="hero-actions">
              <button className="pill" onClick={book}>Обсудить проект <ArrowUpRight /></button>
              <a href="#products">Смотреть работы <ArrowDown /></a>
            </div>
            <Macropad />
          </section>
          <ProductsSection />
          <Services />
          <section className="studio-split" id="about">
            <h2><span>03</span>Студия</h2>
            <p>Мы в DjangoLabs создаём собственные продукты и помогаем другим командам запускать свои.</p>
          </section>
        </main>
      </div>
      <footer id="book">
        <div className="studio-wrap">
          <div className="closing" id="contact">
            <h2>Обсудим<br />проект?</h2>
            <a className="pill" href={bookingUrl} target="_blank" rel="noopener noreferrer">Записаться на звонок <ArrowUpRight /></a>
            <img src={enterKey} alt="" loading="lazy" />
          </div>
          <div className="colophon">
            <Brand />
            <a href="#top">Наверх <ArrowUp /></a>
          </div>
        </div>
      </footer>
      <BookingModal bookingUrl={bookingUrl} open={bookingOpen} onOpenChange={setBookingOpen} />
    </div>
  );
}
