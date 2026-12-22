import Link from "next/link";
import type { ReactNode } from "react";

import { FoxArtwork, type FoxVariant } from "@/components/fox-artwork";
import { PublicBrand } from "@/components/public-brand";
import "./public-brand.css";
import { PublicNavigation } from "@/components/public-navigation";

export function PublicGuideShell({
  eyebrow,
  title,
  description,
  children,
  foxVariant = "standing",
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  foxVariant?: FoxVariant;
}) {
  return (
    <main className="public-guide" id="main-content" tabIndex={-1}>
      <style>{`
        .public-guide{min-height:100dvh;background:linear-gradient(180deg,#f7faff 0%,#eef5fd 48%,#f9fbfe 100%);color:#112643;font-family:inherit}
        .public-guide *{box-sizing:border-box}.public-guide h1,.public-guide h2,.public-guide h3{color:#112643}
        .public-guide__container{width:min(1120px,calc(100% - 40px));margin:0 auto}
        .public-guide__header{height:74px;display:flex;align-items:center;justify-content:space-between;gap:20px}
        .public-guide__nav{display:flex;align-items:center;gap:8px}.public-guide__nav a{font-size:13px;font-weight:800;color:#3f5774;text-decoration:none;padding:9px 11px;border-radius:10px}.public-guide__nav a:hover{background:#edf4fc;color:#0f5cab}.public-guide__nav .primary{background:#145fb4;color:white;padding-inline:16px}
        .public-guide__hero{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:42px;align-items:center;padding:58px 0 48px}.public-guide__eyebrow{font-size:12px;font-weight:900;letter-spacing:.09em;text-transform:uppercase;color:#1263bb}.public-guide h1{font-size:clamp(38px,5.6vw,64px);line-height:1.02;letter-spacing:-.045em;margin:14px 0 18px;max-width:780px}.public-guide__lead{font-size:17px;line-height:1.7;color:#5b7089;max-width:760px;margin:0}.public-guide__fox{min-height:250px;display:grid;place-items:center;color:#0055ed;border:1px solid #d5e4f3;border-radius:26px;background:linear-gradient(145deg,#fff,#e9f3ff);box-shadow:0 22px 54px rgba(33,72,118,.08)}
        .public-guide__section{padding:28px 0 58px}.public-guide__section-title{font-size:clamp(28px,4vw,40px);letter-spacing:-.03em;margin:0 0 10px}.public-guide__section-copy{margin:0 0 24px;color:#60758f;line-height:1.65;max-width:820px}.public-guide__grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.public-guide__grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}.public-guide__card{background:#fff;border:1px solid #d8e3f0;border-radius:18px;padding:22px;box-shadow:0 14px 34px rgba(34,69,110,.05)}.public-guide__card h2,.public-guide__card h3{margin:0 0 9px}.public-guide__card h3{font-size:17px}.public-guide__card p{margin:0;color:#61748c;line-height:1.6;font-size:14px}.public-guide__card a{color:#0f5cab;font-weight:800;text-decoration:none}
        .public-guide__step{display:grid;grid-template-columns:42px 1fr;gap:14px;align-items:start}.public-guide__step-index{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:#e8f2ff;color:#0f5cab;font-weight:900;border:1px solid #cfe0f2}.public-guide__step strong{display:block;margin:2px 0 5px}.public-guide__step span{display:block;color:#63778e;line-height:1.55;font-size:13px}
        .public-guide__actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px}.public-guide__button{display:inline-flex;min-height:46px;align-items:center;justify-content:center;padding:0 18px;border-radius:11px;font-size:13px;font-weight:850;text-decoration:none;border:1px solid #c5d6e8;color:#164b84;background:#fff}.public-guide__button.primary{background:#145fb4;color:#fff;border-color:#145fb4}.public-guide__note{margin-top:18px;padding:14px 16px;border:1px solid #d5e3f1;border-radius:14px;background:#f5f9fe;color:#536b84;font-size:13px;line-height:1.6}
        .public-guide__footer{border-top:1px solid #d9e4f1;padding:26px 0 38px;color:#6a7e94;font-size:12px}.public-guide__footer-row{display:flex;align-items:center;justify-content:space-between;gap:18px}
        .public-guide__footer-links{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.public-guide__footer-links a{color:#0b4f9c;display:inline-flex;align-items:center;min-height:44px;text-decoration:none;font-weight:750}.public-guide__footer-links a:hover{text-decoration:underline}
        @media(max-width:820px){.public-guide__hero{grid-template-columns:1fr;padding-top:34px}.public-guide__fox{min-height:220px}.public-guide__grid,.public-guide__grid.two{grid-template-columns:1fr}.public-guide__nav a:not(.primary){display:none}}
        @media(max-width:520px){.public-guide__container{width:min(100% - 24px,1120px)}.public-guide__hero{padding-bottom:36px}.public-guide h1{font-size:40px}.public-guide__lead{font-size:16px}.public-guide__actions{display:grid}.public-guide__button{width:100%}.public-guide__footer-row{align-items:flex-start;flex-direction:column}}
      `}</style>

      <div className="public-guide__container">
        <header className="public-guide__header">
          <Link href="/" aria-label="O APROVADO — página inicial"><PublicBrand /></Link>
          <PublicNavigation />
        </header>

        <section className="public-guide__hero">
          <div>
            <div className="public-guide__eyebrow">{eyebrow}</div>
            <h1>{title}</h1>
            <p className="public-guide__lead">{description}</p>
          </div>
          <div className="public-guide__fox" aria-hidden="true"><FoxArtwork variant={foxVariant} size={240} /></div>
        </section>

        {children}
      </div>

      <footer className="public-guide__footer">
        <div className="public-guide__container public-guide__footer-row">
          <PublicBrand />
          <div className="public-guide__footer-links"><Link href="/ajuda/instalacao">Como instalar</Link><Link href="/termos-de-uso">Termos de uso (minuta)</Link><span>O APROVADO · estudo orientado, prática e progresso em um só fluxo.</span></div>
        </div>
      </footer>
    </main>
  );
}

