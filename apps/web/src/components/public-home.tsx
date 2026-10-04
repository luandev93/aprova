"use client";

import Link from "next/link";

import { Logo } from "@/components/logo";

const INTEREST_WHATSAPP =
  "https://wa.me/5587992017029?text=" +
  encodeURIComponent("Olá! Quero ser avisado quando a preparação PMPE estiver disponível no APROVA.");

function FoxHeroMark() {
  return (
    <svg viewBox="0 0 420 420" role="img" aria-label="Raposa mascote do APROVA" style={{ width: "100%", height: "auto", display: "block" }}>
      <defs>
        <linearGradient id="foxFur" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff8c32" />
          <stop offset="1" stopColor="#ed5f16" />
        </linearGradient>
        <linearGradient id="foxBlue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2e7ddd" />
          <stop offset="1" stopColor="#0f4d9e" />
        </linearGradient>
        <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#12345c" floodOpacity="0.18" />
        </filter>
      </defs>
      <g filter="url(#softShadow)">
        <path d="M102 112 62 30l94 55M318 112l40-82-94 55" fill="url(#foxFur)" stroke="#a84012" strokeWidth="8" strokeLinejoin="round" />
        <path d="m99 91-20-43 50 31M321 91l20-43-50 31" fill="#ffe2d2" opacity=".95" />
        <path d="M210 72c92 0 150 57 150 143 0 86-62 150-150 150S60 301 60 215C60 129 118 72 210 72Z" fill="url(#foxFur)" stroke="#a84012" strokeWidth="8" />
        <path d="M86 221c17-38 47-54 83-48 14 2 28 9 41 20 13-11 27-18 41-20 36-6 66 10 83 48-5 72-55 121-124 121S91 293 86 221Z" fill="#fff8f1" />
        <ellipse cx="155" cy="192" rx="39" ry="45" fill="#fff" />
        <ellipse cx="265" cy="192" rx="39" ry="45" fill="#fff" />
        <ellipse cx="158" cy="197" rx="18" ry="23" fill="#5a2b15" />
        <ellipse cx="262" cy="197" rx="18" ry="23" fill="#5a2b15" />
        <circle cx="164" cy="189" r="6" fill="#fff" />
        <circle cx="268" cy="189" r="6" fill="#fff" />
        <path d="M185 229c10-10 40-10 50 0-7 14-18 21-25 21s-18-7-25-21Z" fill="#3a241f" />
        <path d="M174 267c11 15 26 22 36 22s25-7 36-22" fill="none" stroke="#71351e" strokeWidth="8" strokeLinecap="round" />
        <g fill="none" stroke="#172b4d" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
          <rect x="109" y="151" width="91" height="78" rx="25" />
          <rect x="220" y="151" width="91" height="78" rx="25" />
          <path d="M200 174h20M109 173 79 160M311 173l30-13" />
        </g>
        <path d="M120 336c17-31 48-47 90-47s73 16 90 47v49H120Z" fill="url(#foxBlue)" />
        <path d="m190 331 20 28 20-28" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

const stats = [
  ["1.320", "vagas no edital"],
  ["R$ 12.937,33", "soldo de até"],
  ["21/02/2027", "data da prova"],
  ["05/10–05/11", "inscrições"],
];

const differentiators = [
  {
    title: "Estudo orientado pelo edital",
    text: "Conteúdo organizado em trilhas, matérias, aulas, questões e progresso para reduzir o tempo perdido procurando material.",
  },
  {
    title: "Prática com feedback imediato",
    text: "Questões, simulados e diagnóstico por tópico ajudam a transformar erro em revisão objetiva — sem quebrar o ritmo de estudo.",
  },
  {
    title: "Progresso visível",
    text: "Acompanhe avanço por módulo, matéria e desempenho para saber exatamente onde insistir e onde acelerar.",
  },
];

export function PublicHome() {
  return (
    <main className="public-home">
      <style>{`
        .public-home{min-height:100dvh;background:linear-gradient(180deg,#f7faff 0%,#edf4fc 55%,#f8fbff 100%);color:#112643;font-family:inherit}
        .public-home *{box-sizing:border-box}
        .public-home__container{width:min(1180px,calc(100% - 40px));margin:0 auto}
        .public-home__header{height:76px;display:flex;align-items:center;justify-content:space-between;gap:20px}
        .public-home__nav{display:flex;align-items:center;gap:10px}
        .public-home__link{color:#38506e;text-decoration:none;font-size:14px;font-weight:700;padding:10px 12px;border-radius:10px}
        .public-home__login{display:inline-flex;align-items:center;justify-content:center;padding:11px 18px;border:1px solid #b9cbe1;border-radius:11px;color:#0f4d9e;text-decoration:none;font-weight:800;background:#fff}
        .public-home__hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr);gap:46px;align-items:center;padding:64px 0 54px}
        .public-home__badge{display:inline-flex;align-items:center;gap:8px;padding:7px 11px;border-radius:999px;background:#e4efff;color:#0d58b0;font-size:12px;font-weight:850;letter-spacing:.03em;text-transform:uppercase}
        .public-home h1{font-size:clamp(42px,6vw,72px);line-height:.98;letter-spacing:-.045em;margin:20px 0 20px;max-width:820px}
        .public-home__lead{font-size:18px;line-height:1.65;color:#50657f;max-width:760px;margin:0}
        .public-home__actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
        .public-home__primary,.public-home__secondary{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:12px;font-size:14px;font-weight:850;text-decoration:none}
        .public-home__primary{background:#145fb4;color:#fff;box-shadow:0 12px 28px rgba(20,95,180,.22)}
        .public-home__secondary{background:#fff;color:#163d6b;border:1px solid #c8d7e9}
        .public-home__stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:34px}
        .public-home__stat{background:rgba(255,255,255,.82);border:1px solid #d8e3f0;border-radius:14px;padding:14px 15px}
        .public-home__stat strong{display:block;font-size:18px;color:#102b50}.public-home__stat span{display:block;margin-top:4px;color:#6b7f97;font-size:11px}
        .public-home__mascot{position:relative;min-height:510px;border:1px solid #d7e4f1;background:radial-gradient(circle at 50% 25%,#fff 0%,#eef5ff 57%,#dae9fb 100%);border-radius:34px;display:flex;align-items:flex-end;justify-content:center;overflow:hidden;box-shadow:0 28px 70px rgba(33,72,118,.13)}
        .public-home__mascot:before{content:"";position:absolute;width:390px;height:390px;border-radius:50%;background:#d7e9ff;top:-105px;right:-115px}
        .public-home__mascot-art{position:relative;width:min(390px,92%);z-index:1;margin-bottom:34px}
        .public-home__mascot-tag{position:absolute;left:22px;top:22px;z-index:2;background:#fff;border:1px solid #d5e1ef;border-radius:12px;padding:10px 12px;font-size:12px;font-weight:800;color:#315374}
        .public-home__section{padding:74px 0}
        .public-home__section-head{display:flex;justify-content:space-between;gap:28px;align-items:flex-end;margin-bottom:28px}
        .public-home__section h2{font-size:clamp(30px,4vw,48px);letter-spacing:-.035em;margin:0;max-width:720px}.public-home__section-head p{max-width:520px;color:#60758f;line-height:1.65;margin:0}
        .public-home__grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.public-home__card{background:#fff;border:1px solid #d8e3f0;border-radius:18px;padding:24px;box-shadow:0 16px 40px rgba(34,69,110,.06)}
        .public-home__card h3{margin:0 0 10px;font-size:18px}.public-home__card p{margin:0;color:#61748c;line-height:1.65;font-size:14px}
        .public-home__tracks{display:grid;grid-template-columns:1fr 1fr;gap:16px}.public-home__track{padding:26px;border-radius:22px;color:#fff;min-height:220px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(135deg,#0e4b91,#1672cf)}
        .public-home__track:nth-child(2){background:linear-gradient(135deg,#143150,#315f8d)}.public-home__track small{font-weight:800;opacity:.8;text-transform:uppercase;letter-spacing:.08em}.public-home__track h3{font-size:28px;margin:12px 0 8px}.public-home__track p{max-width:500px;margin:0;color:#e6f0fb;line-height:1.55}
        .public-home__notice{margin-top:16px;padding:14px 16px;border-radius:14px;background:#fff8df;border:1px solid #f0dea2;color:#725b16;font-size:13px;line-height:1.55}
        .public-home__footer{border-top:1px solid #d9e4f1;padding:28px 0 44px;color:#697d94;font-size:12px}.public-home__footer-row{display:flex;justify-content:space-between;gap:20px;align-items:center}
        @media(max-width:900px){.public-home__hero{grid-template-columns:1fr;padding-top:36px}.public-home__mascot{min-height:430px}.public-home__stats{grid-template-columns:repeat(2,1fr)}.public-home__grid3,.public-home__tracks{grid-template-columns:1fr}.public-home__section-head{align-items:flex-start;flex-direction:column}.public-home__link{display:none}}
        @media(max-width:520px){.public-home__container{width:min(100% - 24px,1180px)}.public-home__header{height:68px}.public-home h1{font-size:42px}.public-home__lead{font-size:16px}.public-home__stats{grid-template-columns:1fr 1fr}.public-home__mascot{min-height:360px;border-radius:24px}.public-home__section{padding:54px 0}.public-home__footer-row{flex-direction:column;align-items:flex-start}}
      `}</style>

      <div className="public-home__container">
        <header className="public-home__header">
          <Logo size={34} />
          <nav className="public-home__nav" aria-label="Navegação pública">
            <a href="#pmpe" className="public-home__link">PMPE</a>
            <a href="#plataforma" className="public-home__link">A plataforma</a>
            <Link href="/login" className="public-home__login">Entrar</Link>
          </nav>
        </header>

        <section className="public-home__hero">
          <div>
            <span className="public-home__badge">Edital publicado · PMPE 2026/2027</span>
            <h1>1.320 vagas. Uma preparação que começa pelo que realmente cai.</h1>
            <p className="public-home__lead">
              O APROVA está preparando trilhas para Soldado QPMG e Oficial Médico — Clínica Geral,
              organizadas a partir do Edital 001/2026 e da banca Instituto AOCP. Menos tempo procurando material. Mais tempo estudando.
            </p>
            <div className="public-home__actions">
              <a href={INTEREST_WHATSAPP} target="_blank" rel="noopener noreferrer" className="public-home__primary">Quero ser avisado</a>
              <Link href="/login" className="public-home__secondary">Já sou aluno</Link>
            </div>
            <div className="public-home__stats" aria-label="Números principais do edital">
              {stats.map(([value, label]) => (
                <div className="public-home__stat" key={label}>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="public-home__mascot" aria-label="Mascote APROVA">
            <span className="public-home__mascot-tag">Raposa APROVA · sua guia de estudos</span>
            <div className="public-home__mascot-art"><FoxHeroMark /></div>
          </div>
        </section>
      </div>

      <section className="public-home__section" id="pmpe">
        <div className="public-home__container">
          <div className="public-home__section-head">
            <h2>Do edital ao plano de estudos, sem ruído.</h2>
            <p>A página pública informa. A área do aluno continua focada em estudar. O mascote entra como orientação e feedback — nunca como distração.</p>
          </div>
          <div className="public-home__tracks">
            <article className="public-home__track">
              <div>
                <small>Trilha em preparação</small>
                <h3>Soldado QPMG</h3>
                <p>Preparação orientada à prova objetiva, redação e aos pontos de corte previstos no edital.</p>
              </div>
              <strong>Prova: 21/02/2027</strong>
            </article>
            <article className="public-home__track">
              <div>
                <small>Trilha em preparação</small>
                <h3>Oficial Médico · Clínica Geral</h3>
                <p>Foco no conteúdo específico, Saúde Pública e Gestão em Saúde conforme a distribuição oficial da seleção.</p>
              </div>
              <strong>Instituto AOCP</strong>
            </article>
          </div>
          <div className="public-home__notice">
            As trilhas PMPE estão anunciadas como futuras enquanto o conteúdo não estiver validado e publicado. A home não promete TAF, avaliação psicológica, correção individual de redação ou qualquer recurso que ainda não esteja disponível no produto.
          </div>
        </div>
      </section>

      <section className="public-home__section" id="plataforma" style={{ paddingTop: 26 }}>
        <div className="public-home__container">
          <div className="public-home__section-head">
            <h2>Uma plataforma feita para manter o aluno em movimento.</h2>
            <p>Interface limpa, progresso objetivo e feedback rápido para o estudo continuar fluindo sem transformar animação ou som em barreira.</p>
          </div>
          <div className="public-home__grid3">
            {differentiators.map((item) => (
              <article className="public-home__card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <footer className="public-home__footer">
        <div className="public-home__container public-home__footer-row">
          <Logo size={28} />
          <span>Dados de divulgação baseados no Edital de Abertura 001/2026. Trilhas PMPE em preparação.</span>
        </div>
      </footer>
    </main>
  );
}
