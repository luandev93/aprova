"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { FoxArtwork } from "@/components/fox-artwork";
import { PublicBrand } from "@/components/public-brand";
import { ProfessionIcon } from "@/components/profession-icon";
import { StudyDemo } from "@/components/study-demo";
import { AwardIcon, BookIcon, ChartIcon, CheckIcon, ChevronRightIcon, HeadsetSupportIcon, ListIcon, TargetIcon, UserIcon } from "@/components/icons";
import { listedPreparations, preparationBoardLabel } from "@/lib/public-catalog";
import { abrangenciaLabels, concursos2027, concursosConferidoEm, orcamentoFederal2027, situacaoLabels, type ConcursoAbrangencia, type ConcursoSituacao } from "@/data/concursos-2027";
import "./public-home.css";

const SUPPORT_WHATSAPP = "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Preciso de ajuda com a plataforma O APROVADO.");
const SUPPORT_EMAIL = "contato@oaprovado.com.br";
const SITUACAO_ORDEM: ConcursoSituacao[] = ["edital", "banca", "autorizado", "comissao", "solicitado", "previsto"];
const FILTROS: ("todos" | ConcursoAbrangencia)[] = ["todos", "federal", "pernambuco", "sertao"];

const methodSteps = [
  { title: "Escolha a matéria e o assunto", text: "Os assuntos seguem uma trilha do básico ao avançado, e o selo “Mais cobrado” mostra o que mais cai. Você escolhe por onde começar." },
  { title: "Responda questões que já caíram", text: "Treine com questões de provas anteriores, uma por vez, e confirme a sua alternativa." },
  { title: "Leia o comentário em formato de aula", text: "Logo abaixo da questão: a regra que explica a resposta, a análise de cada alternativa e os macetes." },
];
const benefits = [
  { title: "Prova real como ponto de partida", text: "Você estuda pelo jeito que a banca pergunta, não por apostilas soltas.", Icon: TargetIcon },
  { title: "O porquê de cada resposta", text: "Cada comentário traz a regra, para o acerto não depender de sorte.", Icon: BookIcon },
  { title: "Progresso por assunto", text: "Veja onde você já domina e onde precisa revisar.", Icon: ChartIcon },
  { title: "Ajuda quando precisar", text: "Guia de uso e atendimento pelo WhatsApp e por e-mail.", Icon: HeadsetSupportIcon },
];

/** Mostra os blocos abaixo da dobra quando entram na tela. Acima da dobra nada some. */
function useReveal(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current;
    if (!container || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fold = window.innerHeight;
    const pending = Array.from(container.querySelectorAll<HTMLElement>("[data-reveal]")).filter((element) => element.getBoundingClientRect().top > fold * 0.92);
    if (!pending.length) return;
    pending.forEach((element) => element.classList.add("is-pending"));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("is-pending");
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    pending.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [root]);
}

/** Contador que sobe até o valor real ao aparecer. Sem animação, mostra o número final. */
function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const duration = 900;
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      setShown(0);
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);
  return <span ref={ref} className="public-home__count">{shown.toLocaleString("pt-BR")}</span>;
}

export function PublicHome() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [filtro, setFiltro] = useState<"todos" | ConcursoAbrangencia>("todos");
  useReveal(rootRef);

  const concursosVisiveis = useMemo(() => concursos2027
    .filter((item) => filtro === "todos" || item.abrangencia === filtro)
    .sort((a, b) => SITUACAO_ORDEM.indexOf(a.situacao) - SITUACAO_ORDEM.indexOf(b.situacao)), [filtro]);
  const contagem = (abrangencia: ConcursoAbrangencia) => concursos2027.filter((item) => item.abrangencia === abrangencia).length;
  const stats = [
    { value: concursos2027.length, label: "concursos de 2027 no radar", Icon: ListIcon },
    { value: concursos2027.filter((item) => item.situacao === "edital").length, label: "já com edital publicado", Icon: AwardIcon },
    { value: contagem("sertao"), label: "no Sertão pernambucano", Icon: TargetIcon },
    { value: listedPreparations.length, label: "preparatórios disponíveis", Icon: BookIcon },
  ];

  return <div className="public-home public-home--landing" ref={rootRef}>
    <div className="public-home__masthead">
      <header className="public-home__container public-home__header">
        <Link href="/" className="public-home__brand-link" aria-label="O APROVADO — página inicial"><PublicBrand /></Link>
        <nav className="public-home__quick-nav" aria-label="Navegação da página"><a href="#metodo">Método</a><a href="#cursos">Cursos</a><a href="#concursos">Concursos 2027</a></nav>
        <nav aria-label="Acesso à plataforma"><Link href="/login" className="public-home__login"><UserIcon size={21}/>Entrar</Link></nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="public-home__container public-home__hero" aria-labelledby="home-title">
          <div className="public-home__hero-copy">
            <span className="public-home__badge public-home__enter"><span className="public-home__pulse" aria-hidden="true"/><strong>NOVO NOME</strong><span>·</span>Agora somos O APROVADO</span>
            <h1 id="home-title" className="public-home__enter public-home__enter--2">Questões de provas anteriores, <span>comentadas como uma aula.</span></h1>
            <p className="public-home__lead public-home__enter public-home__enter--3">Preparação focada no seu cargo e na banca da sua prova. Escolha a matéria, o assunto e treine com questões que já caíram. Ao confirmar a resposta, você lê o comentário com a regra, a análise das alternativas e os macetes.</p>
            <div className="public-home__actions public-home__enter public-home__enter--4"><Link href="/login" className="public-home__button public-home__button--primary"><BookIcon/>Começar agora<ChevronRightIcon/></Link><a href="#concursos" className="public-home__button public-home__button--secondary"><ListIcon/>Ver concursos 2027<ChevronRightIcon/></a></div>
            <div className="public-home__hero-features public-home__enter public-home__enter--5" aria-label="Recursos da plataforma"><span><CheckIcon size={16}/>Foco no cargo e na banca</span><span><CheckIcon size={16}/>Questões anteriores</span><span><CheckIcon size={16}/>Comentário em formato de aula</span><span><CheckIcon size={16}/>Progresso por assunto</span></div>
          </div>
          <div className="public-home__hero-art"><FoxArtwork size={560} variant="running" /></div>
        </section>
        <div className="public-home__container public-home__stats" aria-label="O APROVADO em números">
          {stats.map(({ value, label, Icon }) => <div className="public-home__stat" key={label}><span className="public-home__icon"><Icon size={28}/></span><div><strong><CountUp value={value}/></strong><span>{label}</span></div></div>)}
        </div>

        <section className="public-home__section public-home__journey" id="metodo" aria-labelledby="experience-title">
          <div className="public-home__container public-home__journey-layout">
            <div className="public-home__journey-copy" data-reveal>
              <span className="public-home__journey-kicker"><span aria-hidden="true"/> O MÉTODO O APROVADO</span>
              <h2 id="experience-title">Matéria, assunto, questão. <span>E a resposta explicada logo abaixo.</span></h2>
              <p className="public-home__journey-lead">Sem aula longa antes de começar. Você vai direto às questões de provas anteriores, e cada comentário ensina a regra para você acertar a próxima.</p>
              <ol className="public-home__journey-steps">
                {methodSteps.map((step, index) => <li key={step.title}><span className="public-home__journey-index">{String(index + 1).padStart(2, "0")}</span><div><strong>{step.title}</strong><p>{step.text}</p></div></li>)}
              </ol>
              <Link href="/demonstracao" className="public-home__journey-link">Ver a demonstração completa <ChevronRightIcon size={18}/></Link>
            </div>
            <div className="public-home__journey-demo" data-reveal>
              <div className="public-home__demo-window-label"><span className="public-home__demo-status" aria-hidden="true"/><span>Prévia interativa</span><span className="public-home__demo-window-tag">Sem cadastro</span></div>
              <StudyDemo />
            </div>
          </div>
        </section>

        <section className="public-home__section public-home__courses" id="cursos" aria-labelledby="courses-title">
          <div className="public-home__container">
            <div className="public-home__section-head" data-reveal><h2 id="courses-title">Cursos disponíveis</h2><p>Cada preparação é focada no cargo e no estilo da banca que aplica a prova.</p></div>
            <div className="public-home__course-grid">
              {listedPreparations.map((course) => <Link key={course.slug} href={`/preparatorios/${course.slug}`} className="public-home__course" data-reveal aria-label={`Ver curso: ${course.title} — ${preparationBoardLabel(course)}`}>
                <span className="public-home__course-icon"><ProfessionIcon slug={course.slug} name={course.title} size={26}/></span>
                <span className="public-home__course-text"><small>{course.area} · {preparationBoardLabel(course)}</small><strong>{course.title}</strong></span>
                <ChevronRightIcon size={18}/>
              </Link>)}
            </div>
            <div className="public-home__center" data-reveal><Link href="/preparatorios" className="public-home__button public-home__button--secondary">Ver todos os preparatórios<ChevronRightIcon/></Link></div>
          </div>
        </section>

        <section className="public-home__section public-home__contests" id="concursos" aria-labelledby="contests-title">
          <div className="public-home__container">
            <div className="public-home__section-head" data-reveal><span className="public-home__journey-kicker"><span aria-hidden="true"/> RADAR 2027</span><h2 id="contests-title">Concursos previstos para 2027</h2><p>Federais, do estado de Pernambuco e dos municípios do Sertão. Cada card mostra a situação atual e, quando existe, o link do documento oficial.</p></div>
            <div className="public-home__filters" role="group" aria-label="Filtrar concursos" data-reveal>
              {FILTROS.map((id) => <button type="button" key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id)} className="public-home__filter">{id === "todos" ? "Todos" : abrangenciaLabels[id]}<span>{id === "todos" ? concursos2027.length : contagem(id)}</span></button>)}
            </div>
            <div className="public-home__contest-grid" aria-live="polite">
              {concursosVisiveis.map((item) => <article key={item.id} className={`public-home__contest public-home__contest--${item.situacao}`}>
                <div className="public-home__contest-top"><span className={`public-home__status public-home__status--${item.situacao}`}>{item.situacao === "edital" && <span className="public-home__pulse" aria-hidden="true"/>}{situacaoLabels[item.situacao]}</span><span className="public-home__scope">{abrangenciaLabels[item.abrangencia]}</span></div>
                <h3>{item.orgao}</h3>
                {item.local && <p className="public-home__contest-local">{item.local}</p>}
                <dl>
                  {item.vagas && <div><dt>Vagas</dt><dd>{item.vagas}</dd></div>}
                  {item.cargos && <div><dt>Cargos</dt><dd>{item.cargos}</dd></div>}
                  {item.banca && <div><dt>Banca</dt><dd>{item.banca}</dd></div>}
                  {item.datas && <div><dt>Datas</dt><dd>{item.datas}</dd></div>}
                </dl>
                {item.oficial.length ? <ul className="public-home__contest-sources" aria-label={`Fontes oficiais sobre ${item.orgao}`}>
                  {item.oficial.map((fonte) => <li key={fonte.url}><a href={fonte.url} target="_blank" rel="noopener noreferrer">{fonte.nome}{fonte.publicadaEm ? ` · ${fonte.publicadaEm}` : ""} ↗</a></li>)}
                </ul> : <p className="public-home__contest-nolink">Sem documento oficial publicado até agora.</p>}
              </article>)}
            </div>
            <p className="public-home__source" data-reveal>Os links levam só a editais, Diário Oficial, órgãos e bancas organizadoras. {orcamentoFederal2027} Informações conferidas em {concursosConferidoEm}. Datas e vagas podem mudar: confirme sempre no edital e no site da banca. O APROVADO não faz inscrições e não tem vínculo com os órgãos ou as bancas.</p>
          </div>
        </section>

        <section className="public-home__section" id="plataforma" aria-labelledby="benefits-title"><div className="public-home__container"><div className="public-home__section-head" data-reveal><h2 id="benefits-title">Por que estudar com O APROVADO?</h2><p>Um jeito de estudar que começa pela prova e termina no entendimento.</p></div><div className="public-home__benefits">{benefits.map(({title,text,Icon})=><article className="public-home__benefit" key={title} data-reveal><span className="public-home__icon"><Icon size={28}/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>

        <section className="public-home__section public-home__cta" aria-labelledby="cta-title"><div className="public-home__container public-home__cta-box" data-reveal><div><h2 id="cta-title">Seu próximo edital pode sair em 2027.</h2><p>Comece hoje pelas questões que já caíram.</p></div><div className="public-home__actions"><Link href="/login" className="public-home__button public-home__button--primary"><BookIcon/>Começar agora<ChevronRightIcon/></Link><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer" className="public-home__button public-home__button--secondary"><HeadsetSupportIcon/>Falar com atendimento</a></div></div></section>
      </main>
    </div>
    <footer className="public-home__footer"><div className="public-home__container"><div className="public-home__footer-grid"><div className="public-home__footer-brand"><PublicBrand/><p>Questões de provas anteriores com comentário em formato de aula, para concursos federais, de Pernambuco e do Sertão.</p></div><nav aria-label="Plataforma"><h2>Plataforma</h2><Link href="/preparatorios">Preparatórios</Link><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Guia de uso</Link><Link href="/ajuda/instalacao">Como instalar</Link><Link href="/termos-de-uso">Termos de uso (minuta)</Link><Link href="/login">Área do aluno</Link></nav><nav aria-label="Concursos 2027"><h2>Concursos 2027</h2><a href="#concursos">Radar de concursos</a><Link href="/concursos/hu-brasil">EBSERH / HU Brasil</Link><Link href="/preparatorios">Preparatórios por cargo</Link></nav><nav aria-label="Atendimento"><h2>Atendimento</h2><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp ↗</a><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></nav></div><div className="public-home__footer-bottom"><span>© {new Date().getFullYear()} O APROVADO. Todos os direitos reservados.</span><p>O APROVADO é uma plataforma independente de preparação. Não realiza inscrições em concursos nem tem vínculo com órgãos públicos ou bancas organizadoras.</p></div></div></footer>
  </div>;
}
