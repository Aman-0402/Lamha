import { CalendarCheck, Clock, MapPin, Phone, RotateCw, Wrench } from "lucide-react";
import { href } from "./nav";
import { FAQ, PLACE, TEAM } from "./site";
import { Stage } from "./Stage";

export function About() {
  return (
    <div className="page">
      <div className="wrap">
        <h1>About Lamha</h1>
        <p className="lead">Lamha means a moment. It is a small, made-up watch shop in Vadodara, built to show what a watch shop's website can do. Everything on it, from the prices to the address, is a sample.</p>

        <ul className="cards4 does">
          <li><Watch3 /><h2>We sell</h2><p>Watches built to order: nine styles from dress to diver, digital and smart, in five dials and six straps.</p></li>
          <li><RotateCw size={26} aria-hidden /><h2>We engrave</h2><p>Two lines on the back, and the hands set to the minute you choose.</p></li>
          <li><Wrench size={26} aria-hidden /><h2>We look after</h2><p>Batteries, straps, seals and services. Strap fitting is free for life.</p></li>
          <li><Clock size={26} aria-hidden /><h2>We keep time</h2><p>Every watch is set against a reference clock before it leaves.</p></li>
        </ul>

        <div className="split about-split">
          <div className="shopbig">
            <Stage kind="shop" still="shop" label="A cut-away of the Lamha shop" hint="Drag to turn the shop" />
          </div>
          <div>
            <h2>Find us</h2>
            <ul className="where">
              <li><MapPin size={22} aria-hidden /><span><b>The shop</b>{PLACE.address}</span></li>
              <li><Clock size={22} aria-hidden /><span><b>Hours</b>{PLACE.hours}. Closed on Sundays.</span></li>
              <li><Phone size={22} aria-hidden /><span><b>Call</b><a href={`tel:+91${PLACE.phone}`}>+91 {PLACE.phone}</a></span></li>
            </ul>
            <div className="actions"><a className="btn main" href={href("visit/")}><CalendarCheck size={18} aria-hidden />Try one on</a></div>
          </div>
        </div>

        <h2>Behind the counter</h2>
        <ul className="team">
          {TEAM.map((t) => (
            <li key={t.name}>
              <span className="badge" aria-hidden>{t.initials}</span>
              <div><h3>{t.name}</h3><p className="role">{t.role}</p><p>{t.line}</p></div>
            </li>
          ))}
        </ul>
        <p className="fine">Made-up people for a made-up shop.</p>

        <h2>Questions</h2>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>
          ))}
        </div>
      </div>
    </div>
  );
}

function Watch3() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="5" />
      <path d="M12 9.5V12l1.6 1M9 7l.6-4h4.8L15 7M9 17l.6 4h4.8l.6-4" />
    </svg>
  );
}
