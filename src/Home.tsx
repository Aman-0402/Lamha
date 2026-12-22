import { useMemo, useState } from "react";
import { ArrowRight, CalendarCheck, Clock, MapPin, Ruler, Watch } from "lucide-react";
import { START } from "./home3d/build";
import { caseFit, dialText, parseWrist, rupees, bestSize } from "./logic.js";
import { href } from "./nav";
import { dialOf, photo } from "./shared";
import { CASES, DIALS, PLACE, PROMISES, SIZES, STEPS, type DialId } from "./site";
import { Stage } from "./Stage";
import { ClockSetter, WristDraw } from "./Widgets";

export function Home() {
  const [dial, setDial] = useState<DialId>(START.dial);
  const [mins, setMins] = useState(7 * 60 + 30);
  const [wristText, setWristText] = useState("16");
  const look = useMemo(() => ({ ...START, dial }), [dial]);
  const chosen = dialOf(dial);
  const wrist = parseWrist(wristText) ?? 16;
  const round = CASES[0];
  const size = bestSize(wrist, round, SIZES);
  const fit = caseFit({ wrist, mm: size.mm, reach: round.reach, across: round.across });

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Keep the moment.</h1>
            <p className="lead">A small watch shop in Vadodara. Build yours in 3D, set the hands to the minute that matters to you and have the back engraved. The watch on this page is keeping the real time.</p>
            <div className="actions">
              <a className="btn main" href={href("watches/")}><Watch size={18} aria-hidden />Build your watch</a>
              <a className="btn" href={href("moment/")}><Clock size={18} aria-hidden />Set a moment</a>
            </div>
          </div>
          <div className="hero-stage">
            <Stage kind="watch" look={look} still="hero" label={`${chosen.name} dial watch`} sway hint="Drag to turn" />
            <div className="finish" role="group" aria-label="Dial">
              {DIALS.map((d) => (
                <button key={d.id} type="button" className="swatch" data-d={d.id} aria-pressed={dial === d.id} aria-label={d.name} title={d.name} onClick={() => setDial(d.id)} />
              ))}
              <span aria-live="polite">{chosen.name} dial</span>
            </div>
          </div>
        </div>
      </section>

      <section className="promises" aria-label="What to expect">
        <ul className="wrap">
          {PROMISES.map((p) => <li key={p.head}><b>{p.head}</b><span>{p.text}</span></li>)}
        </ul>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Five cases, drawn in 3D</h2>
          <p className="lead">Each shape wears differently. Open one in the builder to turn it, change the metal and dial, and see the price.</p>
          <ul className="shapes">
            {CASES.map((c) => (
              <li key={c.id}>
                <a href={`${href("watches/")}?s=${c.id}`}>
                  <img src={photo(`case-${c.id}`)} alt={`${c.name} case watch`} width={900} height={700} loading="lazy" />
                  <span><b>{c.name}</b><small>{c.blurb}</small><em>from {rupees(c.price)}</em></span>
                </a>
              </li>
            ))}
            <li className="shapes-more">
              <a href={href("watches/")}>
                <span><b>Make it yours</b><small>Metal, dial, strap, movement, glass and a back with your words.</small><em>Open the builder <ArrowRight size={16} aria-hidden /></em></span>
              </a>
            </li>
          </ul>
        </div>
      </section>

      <section className="section tint">
        <div className="wrap split">
          <div>
            <h2>Which minute?</h2>
            <p className="lead">A wedding, a first day, a birth. Move the hands to the minute it happened. We set a real watch to it, and engrave the day on the back.</p>
            <ClockSetter mins={mins} onChange={setMins} id="home-clock" />
            <div className="actions">
              <a className="btn main" href={`${href("moment/")}?t=${mins}`}><Clock size={18} aria-hidden />Put {dialText(mins)} on a watch</a>
            </div>
          </div>
          <div>
            <h2>Does it fit your wrist?</h2>
            <p className="lead">A watch that reaches past the edge of your wrist feels wrong all day. Enter your wrist to see a 38 mm round, drawn to scale.</p>
            <label className="field narrow"><span>Wrist, in cm</span>
              <input inputMode="decimal" value={wristText} onChange={(e) => setWristText(e.target.value)} aria-describedby="home-wrist" />
            </label>
            <p id="home-wrist" className="fine">{fit.verdict === "good" ? "Sits well." : fit.verdict === "snug" ? "A little snug." : "Too big at this size."} We would pick {size.mm} mm for you.</p>
            <WristDraw wrist={wrist} mm={size.mm} reach={round.reach} across={round.across} label={`A ${size.mm} mm round watch on a ${wrist} cm wrist, drawn to scale`} />
            <div className="actions"><a className="btn" href={`${href("fit/")}#wrist`}><Ruler size={18} aria-hidden />Full fit guide</a></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>From idea to your wrist</h2>
          <ol className="steps">
            {STEPS.map((s) => <li key={s.head}><h3>{s.head}</h3><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section tint">
        <div className="wrap split">
          <div className="shopcard">
            <Stage kind="shop" still="shop" label="A cut-away of the Lamha shop: a cabinet wall of watches, a counter and a watchmaker's bench" hint="Drag to turn the shop" />
          </div>
          <div>
            <h2>A small shop with a loud clock</h2>
            <p className="lead">A cabinet wall of watches, a velvet tray at the counter and a bench where straps are fitted while you wait. The clock on the wall in the picture is keeping the real time too.</p>
            <ul className="where">
              <li><MapPin size={22} aria-hidden /><span><b>{PLACE.address}</b>{PLACE.hours}</span></li>
            </ul>
            <div className="actions">
              <a className="btn main" href={href("visit/")}><CalendarCheck size={18} aria-hidden />Try one on</a>
              <a className="btn" href={href("about/")}>About the shop</a>
            </div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Bring your wrist. We will find the watch.</h2>
          <p>Try three watches on, free, any day but Sunday.</p>
          <a className="btn main" href={href("visit/")}>Pick a day</a>
        </div>
      </section>
    </>
  );
}
