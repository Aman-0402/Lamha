import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { Fit } from "./Fit";
import { Header, NAV, Wordmark } from "./Header";
import { Home } from "./Home";
import { whatsappUrl } from "./logic.js";
import { Moment } from "./Moment";
import { href, page } from "./nav";
import { Collection } from "./Collection";
import { About } from "./Pages";
import { DEVELOPER, PLACE } from "./site";
import { Visit } from "./Visit";
import { Watches } from "./Watches";

const hello = whatsappUrl(PLACE.phone, `Hello ${PLACE.name}, I have a question.`);
const PAGES = { home: Home, watches: Watches, moment: Moment, fit: Fit, visit: Visit, collection: Collection, about: About };

export default function App() {
  const Page = PAGES[page];
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />

      <main id="main"><Page /></main>

      <footer>
        <div className="wrap">
          <div>
            <Wordmark />
            <p>{PLACE.tagline}</p>
            <p>{PLACE.address}</p>
            <p>{PLACE.hours}. Closed on Sundays.</p>
          </div>
          <nav aria-label="Footer pages">
            {NAV.map(({ label, slug }) => <a key={label} href={href(slug)}>{label}</a>)}
          </nav>
          <div className="foot-talk">
            <a className="btn small" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call the shop</a>
            <a className="btn small" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
          </div>
          <p className="foot-credit">Sample website by <a href={whatsappUrl(DEVELOPER.phone, `I want a website like ${PLACE.name}.`)} target="_blank" rel="noreferrer">{DEVELOPER.name}</a></p>
        </div>
      </footer>

      {/* The builder, moment and visit pages have their own bar at the bottom. */}
      {page !== "watches" && page !== "moment" && page !== "visit" && (
        <nav aria-label="Quick actions" className="quick">
          <a className="btn" href={`tel:+91${PLACE.phone}`}><Phone size={18} aria-hidden />Call</a>
          <a className="btn" href={hello} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
          <a className="btn main" href={href("visit/")}><CalendarCheck size={18} aria-hidden />Try on</a>
        </nav>
      )}
    </>
  );
}
