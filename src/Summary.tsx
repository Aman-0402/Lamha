import { useState } from "react";
import { Link2, MessageCircle } from "lucide-react";
import { START } from "./home3d/start";
import { dayText, dialText, quote, readyDay, rupees, today, watchText, whatsappUrl } from "./logic.js";
import { DATA, type Pick } from "./pick";
import { caseOf, dialOf, metalOf, sizeOf, strapOf } from "./shared";
import { PLACE } from "./site";

/** The price, the ready day and the words of the WhatsApp message for a pick. */
export function useOrder(pick: Pick, name = "") {
  const q = quote(pick, DATA);
  const ready = dayText(readyDay(today(), q.days));
  const kind = caseOf(pick.shape);
  const names = `${kind.name} ${kind.group === "smart" ? "watch" : "case"}, ${sizeOf(pick.size).mm} mm, ${metalOf(pick.metal).name.toLowerCase()}, ${dialOf(pick.dial).name.toLowerCase()} ${kind.group === "smart" ? "face" : "dial"}, ${strapOf(pick.strap).name.toLowerCase()}`;
  const link = whatsappUrl(PLACE.phone, watchText({
    place: PLACE.name, names, lines: q.lines, total: q.total, ready, name: name.trim(),
    time: pick.time === null ? "" : dialText(pick.time), text: pick.text,
  }));
  return { q, ready, names, link };
}

/** A pick is still the start when nothing was changed. */
export const isStart = (p: Pick) => JSON.stringify({ ...p, glass: 0, water: 0 }) === JSON.stringify({ ...START, glass: 0, water: 0 });

/** The price card: lines, total, name and the buttons that send it. */
export function Summary({ pick, title = "Your watch" }: { pick: Pick; title?: string }) {
  const [name, setName] = useState("");
  const [copied, setCopied] = useState(false);
  const { q, ready, link } = useOrder(pick, name);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* the address bar already has it */
    }
  };
  return (
    <section className="total" aria-label={title}>
      <h2>{title}</h2>
      <ul>{q.lines.map((l) => <li key={l.label}><span>{l.label}</span><b>{l.price ? rupees(l.price) : "Included"}</b></li>)}</ul>
      <p className="sum"><strong>{rupees(q.total)}</strong><span>Ready around {ready}</span></p>
      <label className="field"><span>Your name <span className="optional">Optional</span></span>
        <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
      </label>
      <div className="actions">
        <a className="btn main" href={link} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />Send on WhatsApp</a>
        <button type="button" className="btn" onClick={copy}><Link2 size={18} aria-hidden />{copied ? "Link copied" : "Copy link"}</button>
      </div>
      <p className="fine">Sample prices. No online payment: you pay when you collect.</p>
    </section>
  );
}
