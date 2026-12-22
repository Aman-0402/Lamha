import { CalendarCheck, Clock, MapPin, Phone, RotateCw, Wrench } from "lucide-react";
import { rupees } from "./logic.js";
import { href } from "./nav";
import { photo } from "./shared";
import { CASES, FAQ, PLACE } from "./site";
import { Stage } from "./Stage";

export function Gallery() {
  return (
    <div className="page">
      <div className="wrap">
        <h1>Gallery</h1>
        <p className="lead">Every case we make, and the shop. These pictures are drawn from the same 3D models as the builder, so what you see is what you can order.</p>
        <ul className="cards gallery">
          {CASES.map((c) => (
            <li key={c.id}>
              <img src={photo(`case-${c.id}`)} alt={`${c.name} case watch`} width={900} height={700} loading="lazy" />
              <h2>{c.name}</h2>
              <p>{c.blurb}</p>
              <div><b>from {rupees(c.price)}</b><a href={`${href("watches/")}?s=${c.id}`}>Open in the builder</a></div>
            </li>
          ))}
          <li>
            <img src={photo("back")} alt="The back of a watch, engraved with two lines of words" width={900} height={700} loading="lazy" />
            <h2>The back</h2>
            <p>Two lines of your own words, engraved. The ring of small letters around it is ours.</p>
            <div><b>+ {rupees(300)}</b><a href={href("moment/")}>Write yours</a></div>
          </li>
          <li>
            <img src={photo("shop")} alt="A cut-away of the shop" width={1000} height={800} loading="lazy" />
            <h2>The shop</h2>
            <p>A cabinet wall of watches, a counter and a bench for straps.</p>
            <div><b>Vadodara</b><a href={href("about/")}>About the shop</a></div>
          </li>
        </ul>
      </div>
    </div>
  );
}

export function About() {
  return (
    <div className="page">
      <div className="wrap">
        <h1>About Lamha</h1>
        <p className="lead">Lamha means a moment. It is a small, made-up watch shop in Vadodara, built to show what a watch shop's website can do. Everything on it, from the prices to the address, is a sample.</p>

        <ul className="cards4 does">
          <li><Watch3 /><h2>We sell</h2><p>Watches built to order from five cases, five dials, five straps and three movements.</p></li>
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
