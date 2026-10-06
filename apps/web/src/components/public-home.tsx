"use client";

import Link from "next/link";

import { FoxRunningMark } from "@/components/fox-line-art";
import { Logo } from "@/components/logo";
import { ProfessionIcon } from "@/components/profession-icon";

const AOCP_CONTEST_URL = "https://www.institutoaocp.org.br/concursos/714";
const INTEREST_WHATSAPP =
  "https://wa.me/5587992017029?text=" +
  encodeURIComponent("Olá! Quero ser avisado quando a preparação PMPE estiver disponível no APROVA.");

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
    text: "Questões, simulados e diagnóstico por tópico ajudam a transformar erro em revisão objetiva sem quebrar o ritmo de estudo.",
  },
  {
    title: "Progresso visível",
    text: "Acompanhe avanço por módulo, matéria e desempenho para saber exatamente onde insistir e onde acelerar.",
  },
];

const careers = [
  {
    id: "soldado",
    eyebrow: "Soldado QPMG",
    title: "Soldado da Polícia Militar",
    profession: "PMPE",
    summary: "1.250 vagas · nível médio · soldo de R$ 5.617,92",
    details: [
      "Prova objetiva e redação em 21/02/2027.",
      "Preparação APROVA em desenvolvimento para a matriz do Edital 001/2026.",
      "Etapas posteriores incluem exames de saúde, TAF, avaliação psicológica e investigação social.",
    ],
  },
  {
    id: "medico",
    eyebrow: "Oficial Médico",
    title: "2º Tenente QOM · Clínica Geral",
    profession: "Médico Plantonista",
    summary: "15 vagas em Clínica Geral · nível superior · soldo de R$ 12.937,33",
    details: [
      "Prova em 21/02/2027, no turno destinado aos cargos de Oficial.",
      "Trilha APROVA prevista com conteúdo específico, Saúde Pública e Gestão de Saúde.",
      "O ingresso exige os requisitos profissionais e militares definidos no edital oficial.",
    ],
  },
];

function PmpeCareerIcon({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M24 5 38 10v10c0 10-5.6 17.5-14 23-8.4-5.5-14-13-14-23V10Z" />
      <path d="m24 13 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2-4.5-4.4 6.2-.9Z" />
    </svg>
  );
}

function CareerFox({ profession }: { profession: string }) {
  return (
    <div className="public-home__career-fox" aria-hidden="true">
      <FoxRunningMark size={150} />
      <span className="public-home__career-badge">
        {profession === "PMPE" ? <PmpeCareerIcon size={24} /> : <ProfessionIcon name={profession} size={24} />}
      </span>
    </div>
  );
}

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
        .public-home__link:hover{background:#eef5ff;color:#0f4d9e}
        .public-home__login{display:inline-flex;align-items:center;justify-content:center;padding:11px 18px;border:1px solid #b9cbe1;border-radius:11px;color:#0f4d9e;text-decoration:none;font-weight:800;background:#fff}
        .public-home__hero{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(320px,.88fr);gap:42px;align-items:center;padding:56px 0 50px}
        .public-home__badge{display:inline-flex;align-items:center;gap:8px;padding:7px 11px;border-radius:999px;background:#e4efff;color:#0d58b0;font-size:12px;font-weight:850;letter-spacing:.03em;text-transform:uppercase}
        .public-home h1{font-size:clamp(42px,6vw,70px);line-height:.99;letter-spacing:-.045em;margin:20px 0;max-width:820px}
        .public-home__lead{font-size:18px;line-height:1.65;color:#50657f;max-width:760px;margin:0}
        .public-home__actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
        .public-home__primary,.public-home__secondary,.public-home__official,.public-home__pending{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:12px;font-size:14px;font-weight:850;text-decoration:none;transition:transform 150ms ease,box-shadow 150ms ease,border-color 150ms ease}
        .public-home__primary{background:#145fb4;color:#fff;box-shadow:0 12px 28px rgba(20,95,180,.22)}
        .public-home__secondary{background:#fff;color:#163d6b;border:1px solid #c8d7e9}
        .public-home__official{background:#edf5ff;color:#0d58b0;border:1px solid #bdd4ef}
        .public-home__pending{background:#f5f7fa;color:#718096;border:1px solid #d9e2ec;cursor:not-allowed}
        .public-home__primary:hover,.public-home__secondary:hover,.public-home__official:hover{transform:translateY(-1px)}
        .public-home a:focus-visible{outline:3px solid rgba(20,95,180,.34);outline-offset:3px}
        .public-home__stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:34px}
        .public-home__stat{background:rgba(255,255,255,.82);border:1px solid #d8e3f0;border-radius:14px;padding:14px 15px}
        .public-home__stat strong{display:block;font-size:18px;color:#102b50}.public-home__stat span{display:block;margin-top:4px;color:#6b7f97;font-size:11px}
        .public-home__hero-art{position:relative;min-height:460px;border:1px solid #d7e4f1;background:linear-gradient(135deg,rgba(255,255,255,.95),rgba(221,236,255,.88));border-radius:30px;display:grid;place-items:center;overflow:hidden;box-shadow:0 28px 70px rgba(33,72,118,.10)}
        .public-home__hero-art:before,.public-home__hero-art:after{content:"";position:absolute;inset:auto;background:#9ec5ef;border-radius:999px;opacity:.18;filter:blur(1px)}
        .public-home__hero-art:before{width:520px;height:2px;transform:rotate(-12deg);left:-30px;bottom:120px}.public-home__hero-art:after{width:420px;height:2px;transform:rotate(9deg);right:-30px;bottom:90px}
        .public-home__hero-fox{position:relative;color:#2f7fd6;opacity:.82;transform:scale(1.65);z-index:1}
        .public-home__hero-watermark{position:absolute;inset:0;background:radial-gradient(circle at 70% 28%,rgba(73,137,207,.17),transparent 42%),linear-gradient(180deg,transparent 60%,rgba(77,131,190,.08));z-index:0}
        .public-home__section{padding:68px 0;scroll-margin-top:18px}
        .public-home__section-head{display:flex;justify-content:space-between;gap:28px;align-items:flex-end;margin-bottom:28px}
        .public-home__section h2{font-size:clamp(30px,4vw,46px);letter-spacing:-.035em;margin:0;max-width:720px}.public-home__section-head p{max-width:520px;color:#60758f;line-height:1.65;margin:0}
        .public-home__grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.public-home__card{background:#fff;border:1px solid #d8e3f0;border-radius:18px;padding:24px;box-shadow:0 16px 40px rgba(34,69,110,.06)}
        .public-home__card h3{margin:0 0 10px;font-size:18px}.public-home__card p{margin:0;color:#61748c;line-height:1.65;font-size:14px}
        .public-home__tracks{display:grid;grid-template-columns:1fr 1fr;gap:16px}.public-home__track{position:relative;padding:26px;border-radius:22px;color:#fff;min-height:230px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(135deg,#0e4b91,#1672cf);overflow:hidden;text-decoration:none}
        .public-home__track:nth-child(2){background:linear-gradient(135deg,#143150,#315f8d)}.public-home__track:after{content:"";position:absolute;width:230px;height:230px;border:1px solid rgba(255,255,255,.18);border-radius:50%;right:-70px;top:-90px}.public-home__track small{font-weight:800;opacity:.8;text-transform:uppercase;letter-spacing:.08em}.public-home__track h3{font-size:28px;margin:12px 0 8px}.public-home__track p{max-width:500px;margin:0;color:#e6f0fb;line-height:1.55}.public-home__track-cta{margin-top:22px;font-weight:800;font-size:13px}
        .public-home__career-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.public-home__career{background:#fff;border:1px solid #d8e3f0;border-radius:24px;padding:26px;box-shadow:0 18px 45px rgba(34,69,110,.07);scroll-margin-top:22px}
        .public-home__career-top{display:grid;grid-template-columns:170px minmax(0,1fr);gap:20px;align-items:center}.public-home__career-fox{position:relative;min-height:130px;display:grid;place-items:center;color:#1f6ab8;background:linear-gradient(145deg,#f4f9ff,#e7f1fd);border:1px solid #d8e7f7;border-radius:20px}.public-home__career-badge{position:absolute;right:12px;bottom:12px;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:#fff;border:1px solid #c9dced;color:#0d58b0;box-shadow:0 5px 14px rgba(15,77,158,.12)}
        .public-home__career small{font-size:11px;color:#0d58b0;font-weight:850;text-transform:uppercase;letter-spacing:.08em}.public-home__career h3{font-size:24px;line-height:1.1;margin:6px 0 8px}.public-home__career-summary{margin:0;color:#536a83;line-height:1.5;font-size:14px}.public-home__career ul{margin:20px 0 0;padding-left:19px;color:#52677f;font-size:13px;line-height:1.6}.public-home__career-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:20px}.public-home__career-note{font-size:11px;line-height:1.5;color:#74879c;margin-top:12px}
        .public-home__notice{margin-top:16px;padding:14px 16px;border-radius:14px;background:#fff8df;border:1px solid #f0dea2;color:#725b16;font-size:13px;line-height:1.55}
        .public-home__footer{border-top:1px solid #d9e4f1;padding:28px 0 44px;color:#697d94;font-size:12px}.public-home__footer-row{display:flex;justify-content:space-between;gap:20px;align-items:center}.public-home__footer-links{display:flex;gap:12px}.public-home__footer-links a{color:#0f5cab;text-decoration:none;font-weight:800}
        @media(max-width:900px){.public-home__hero{grid-template-columns:1fr;padding-top:36px}.public-home__hero-art{min-height:360px}.public-home__stats{grid-template-columns:repeat(2,1fr)}.public-home__grid3,.public-home__tracks,.public-home__career-grid{grid-template-columns:1fr}.public-home__section-head{align-items:flex-start;flex-direction:column}.public-home__link{display:none}}
        @media(max-width:560px){.public-home__container{width:min(100% - 24px,1180px)}.public-home__header{height:68px}.public-home h1{font-size:42px}.public-home__lead{font-size:16px}.public-home__actions,.public-home__career-actions{display:grid;grid-template-columns:1fr}.public-home__primary,.public-home__secondary,.public-home__official,.public-home__pending{width:100%;text-align:center}.public-home__stats{grid-template-columns:1fr 1fr}.public-home__hero-art{min-height:300px;border-radius:24px}.public-home__hero-fox{transform:scale(1.25)}.public-home__section{padding:52px 0}.public-home__career{padding:20px}.public-home__career-top{grid-template-columns:1fr}.public-home__footer-row{flex-direction:column;align-items:flex-start}}
        @media(max-width:380px){.public-home h1{font-size:36px}.public-home__stats{grid-template-columns:1fr}.public-home__badge{font-size:10px}.public-home__hero-art{min-height:260px}.public-home__hero-fox{transform:scale(1.05)}}
        @media(prefers-reduced-motion:reduce){.public-home__primary,.public-home__secondary,.public-home__official{transition:none}.public-home__primary:hover,.public-home__secondary:hover,.public-home__official:hover{transform:none}}
      `}</style>

      <div className="public-home__container">
        <header className="public-home__header">
          <Logo size={34} />
          <nav className="public-home__nav" aria-label="Navegação pública">
            <a href="#pmpe" className="public-home__link">PMPE</a>
            <a href="#cargos" className="public-home__link">Cargos</a>
            <a href="#plataforma" className="public-home__link">A plataforma</a>
            <Link href="/demonstracao" className="public-home__link">Demonstração</Link>
            <Link href="/ajuda" className="public-home__link">Ajuda</Link>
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
              <Link href="/demonstracao" className="public-home__secondary">Ver como funciona</Link>
              <Link href="/login" className="public-home__secondary">Já sou aluno</Link>
              <a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer" className="public-home__official">Página oficial do concurso</a>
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

          <div className="public-home__hero-art" aria-label="Raposa linear do APROVA">
            <div className="public-home__hero-watermark" />
            <div className="public-home__hero-fox"><FoxRunningMark size={260} /></div>
          </div>
        </section>
      </div>

      <section className="public-home__section" id="pmpe">
        <div className="public-home__container">
          <div className="public-home__section-head">
            <h2>Escolha a trilha e veja o que importa para o cargo.</h2>
            <p>Os cards agora são funcionais: cada um leva aos detalhes do cargo e aos acessos oficiais do concurso.</p>
          </div>
          <div className="public-home__tracks">
            <a href="#soldado" className="public-home__track" aria-label="Ver detalhes de Soldado QPMG">
              <div><small>Trilha em preparação</small><h3>Soldado QPMG</h3><p>Preparação orientada à prova objetiva, redação e aos pontos de corte previstos no edital.</p></div>
              <span className="public-home__track-cta">Ver detalhes do cargo →</span>
            </a>
            <a href="#medico" className="public-home__track" aria-label="Ver detalhes de Oficial Médico Clínica Geral">
              <div><small>Trilha em preparação</small><h3>Oficial Médico · Clínica Geral</h3><p>Foco no conteúdo específico, Saúde Pública e Gestão de Saúde, com leitura orientada pelo edital.</p></div>
              <span className="public-home__track-cta">Ver detalhes do cargo →</span>
            </a>
          </div>
        </div>
      </section>

      <section className="public-home__section" id="cargos" style={{ paddingTop: 24 }}>
        <div className="public-home__container">
          <div className="public-home__section-head"><h2>Detalhes por cargo.</h2><p>A raposa permanece discreta e assume apenas a identidade visual da profissão, sem competir com a informação principal.</p></div>
          <div className="public-home__career-grid">
            {careers.map((career) => (
              <article className="public-home__career" id={career.id} key={career.id}>
                <div className="public-home__career-top">
                  <CareerFox profession={career.profession} />
                  <div><small>{career.eyebrow}</small><h3>{career.title}</h3><p className="public-home__career-summary">{career.summary}</p></div>
                </div>
                <ul>{career.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
                <div className="public-home__career-actions">
                  <span className="public-home__pending" aria-label={`Inscrição oficial de ${career.eyebrow} ainda não liberada pela banca`}>Inscrição oficial · aguardando AOCP</span>
                  <a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer" className="public-home__secondary" aria-label={`Abrir editais e publicações oficiais de ${career.eyebrow}`}>Editais e publicações oficiais</a>
                </div>
                <p className="public-home__career-note">O portal oficial do Instituto AOCP ainda não apresenta link específico de inscrição para este concurso. O APROVA não intermedeia inscrições; quando a banca liberar o acesso, o CTA poderá apontar diretamente para o fluxo oficial.</p>
              </article>
            ))}
          </div>
          <div className="public-home__notice">O APROVA não realiza a inscrição no concurso. Consulte sempre o portal oficial do Instituto AOCP para editais, comunicados e liberação do formulário de inscrição.</div>
        </div>
      </section>

      <section className="public-home__section" id="plataforma" style={{ paddingTop: 26 }}>
        <div className="public-home__container">
          <div className="public-home__section-head"><h2>Uma plataforma feita para manter o aluno em movimento.</h2><p>Interface limpa, progresso objetivo e feedback rápido para o estudo continuar fluindo sem transformar animação ou som em barreira.</p></div>
          <div className="public-home__grid3">
            {differentiators.map((item) => <article className="public-home__card" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}
          </div>
        </div>
      </section>

      <footer className="public-home__footer">
        <div className="public-home__container public-home__footer-row">
          <Logo size={28} />
          <span>Dados de divulgação baseados no Edital de Abertura 001/2026. Banca: Instituto AOCP. Trilhas PMPE em preparação.</span>
          <div className="public-home__footer-links"><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Ajuda</Link></div>
        </div>
      </footer>
    </main>
  );
}
