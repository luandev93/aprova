import { useId } from "react";
import "./public-brand.css";

/** Three ribbons reproduce the geometry of the latest supplied brand sketch. */
export function PublicBrand() {
  const id = `public-brand-${useId().replaceAll(":", "")}`;
  return <span className="public-brand" aria-label="O APROVADO — Concursos Públicos">
    <svg width="44" height="44" viewBox="0 0 858 710" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-right`} x1="438" y1="0" x2="645" y2="568" gradientUnits="userSpaceOnUse"><stop stopColor="#00b5f4"/><stop offset=".38" stopColor="#0058fa"/><stop offset="1" stopColor="#060c63"/></linearGradient>
        <linearGradient id={`${id}-left`} x1="428" y1="273" x2="0" y2="710" gradientUnits="userSpaceOnUse"><stop stopColor="#0098ff"/><stop offset=".48" stopColor="#0047e8"/><stop offset="1" stopColor="#060a51"/></linearGradient>
        <linearGradient id={`${id}-base`} x1="257" y1="640" x2="858" y2="640" gradientUnits="userSpaceOnUse"><stop stopColor="#070e61"/><stop offset=".52" stopColor="#0046df"/><stop offset="1" stopColor="#009eff"/></linearGradient>
      </defs>
      <path d="M438 0 347 147 590 568H645L716 451Z" fill={`url(#${id}-right)`}/>
      <path d="M266 273H428L171 710H0Z" fill={`url(#${id}-left)`}/>
      <path d="M257 571 770 568 858 710H339Z" fill={`url(#${id}-base)`}/>
    </svg>
    <span className="public-brand__type"><strong>O APROVADO</strong><span>CONCURSOS PÚBLICOS</span></span>
  </span>;
}
