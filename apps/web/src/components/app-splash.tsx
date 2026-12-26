import { FoxArtwork } from "@/components/fox-artwork";
import "./app-splash.css";

// Uma vez por abertura do app; o toque pula. "?abertura" mostra no navegador, para teste.
const SCRIPT = `(function(){var d=document.documentElement,s=document.getElementById("app-splash");s.addEventListener("click",function(){d.dataset.splash="off"});if(/[?&]abertura\\b/.test(location.search)){d.dataset.splash="on";return}try{if(sessionStorage.getItem("aprova-splash"))d.dataset.splash="off";else if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)sessionStorage.setItem("aprova-splash","1")}catch(e){}})();`;

/**
 * Abertura animada do app instalado (PWA). Vem no HTML do servidor para pintar
 * no primeiro quadro, logo depois da tela fixa do sistema (mesmo azul e marca
 * de manifest.ts), e some sozinha por CSS, sem depender do JavaScript.
 * No navegador comum (sem "?abertura") e com "reduzir movimento" não aparece.
 */
export function AppSplash() {
  return (
    <>
      <div id="app-splash" className="app-splash" aria-hidden="true">
        <svg className="app-splash__mark" viewBox="0 0 858 710" fill="#fff">
          <path className="app-splash__right" d="M438 0 347 147 590 568H645L716 451Z" />
          <path className="app-splash__left" d="M266 273H428L171 710H0Z" />
          <path className="app-splash__base" d="M257 571 770 568 858 710H339Z" />
        </svg>
        <span className="app-splash__name">O APROVADO</span>
        <span className="app-splash__fox">
          <FoxArtwork size={150} variant="running" tone="white" />
        </span>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
