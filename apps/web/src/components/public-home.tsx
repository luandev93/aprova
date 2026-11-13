"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FoxArtwork } from "@/components/fox-artwork";
import { PublicBrand } from "@/components/public-brand";
import { PublicContestCard } from "@/components/public-contest-card";
import { StudyDemo } from "@/components/study-demo";
import { HuBrasilAnnouncement } from "@/components/hu-brasil-announcement";
import { BookIcon, ChartIcon, CheckIcon, ChevronRightIcon, CommunityHealthIcon, HeadsetSupportIcon, ListIcon, MonitorIcon, TargetIcon, UserIcon, AlertCircleIcon } from "@/components/icons";
import { getPublicOffer } from "@/lib/public-api";
import { PMPE_PREPARATION_SLUG } from "@/lib/public-catalog";
import "./public-home.css";

const AOCP_CONTEST_URL = "https://www.institutoaocp.org.br/concursos/714";
const SUPPORT_WHATSAPP = "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Preciso de ajuda com a plataforma APROVA.");
const SUPPORT_EMAIL = "contato@oaprovado.com.br";
const stats = [
  { value: "1.320", label: "vagas", detail: "Soldado QPMG e cargos de Oficial", Icon: CommunityHealthIcon },
  { value: "R$ 12.937,33", label: "soldo de até", detail: "Consulte os valores de cada cargo", Icon: ChartIcon },
  { value: "21/02/2027", label: "Prova prevista em", detail: "Prepare-se com antecedência", Icon: CalendarIcon },
  { value: "23/11/2026", label: "Inscrições prorrogadas até", detail: "Às 14h · horário de Brasília", Icon: ListIcon },
];
const benefits = [
  { title: "Foco no que cai", text: "Trilhas organizadas a partir do edital e dos conteúdos de cada cargo.", Icon: TargetIcon },
  { title: "Estudo organizado", text: "Aulas por matéria para orientar sua rotina e a próxima revisão.", Icon: ChartIcon },
  { title: "Tecnologia a seu favor", text: "Questões, simulados e acompanhamento da sua evolução.", Icon: MonitorIcon },
  { title: "Ajuda para continuar", text: "Guia de uso da plataforma e canal de atendimento para suas dúvidas.", Icon: HeadsetSupportIcon },
];
const careers = [
  { id: "soldado", title: "Soldado QPMG", image: "soldado", description: "Preparação orientada à prova objetiva e à redação da PMPE.", summary: "1.250 vagas · nível médio · soldo de R$ 5.617,92", details: ["Prova objetiva e redação previstas para 21/02/2027.", "Consulte a matriz de conteúdos do Edital 001/2026.", "Exames de saúde, TAF, avaliação psicológica e investigação social conforme o edital."] },
  { id: "medico", title: "Oficial Médico", image: "medico", description: "Conteúdo específico para a carreira médica na PMPE.", summary: "Clínica Geral · 15 vagas · soldo de R$ 12.937,33", details: ["Prova prevista para 21/02/2027, no turno dos cargos de Oficial.", "Preparação direcionada a Clínica Geral, Saúde Pública e Gestão de Saúde.", "Consulte os requisitos profissionais e militares no edital oficial."] },
];
function CalendarIcon({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 18h2M12 18h2"/></svg>;
}
export function PublicHome() {
  const [pmpeAvailable, setPmpeAvailable] = useState(false);
  useEffect(() => {
    let active = true;
    getPublicOffer(PMPE_PREPARATION_SLUG).then((offer) => { if (active) setPmpeAvailable(offer !== null); }).catch(() => { if (active) setPmpeAvailable(false); });
    return () => { active = false; };
  }, []);
  const pmpeRoute = `/preparatorios/${PMPE_PREPARATION_SLUG}`;
  return <div className="public-home">
    <div className="public-home__masthead">
      <header className="public-home__container public-home__header">
        <Link href="/" className="public-home__brand-link" aria-label="APROVA — página inicial"><PublicBrand /></Link>
        <nav className="public-home__quick-nav" aria-label="Navegação da página"><a href="#pmpe">Trilhas</a><a href="#experiencia">Como funciona</a><Link href="/preparatorios">Preparatórios</Link></nav>
        <nav aria-label="Acesso à plataforma"><Link href="/login" className="public-home__login"><UserIcon size={21}/>Entrar</Link></nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="public-home__container public-home__hero" aria-labelledby="home-title">
          <div className="public-home__hero-copy">
            <span className="public-home__badge"><AlertCircleIcon size={17}/><strong>EDITAL PUBLICADO</strong><span>·</span>PMPE 2026/2027</span>
            <h1 id="home-title"><span className="public-home__vacancies">1.320</span> vagas.<br/>Uma preparação que<br className="public-home__desktop-break"/> começa pelo que <span>realmente cai.</span></h1>
            <p className="public-home__lead">Conheça os cargos de Soldado QPMG e Oficial Médico da PMPE. Estude com foco, tecnologia e uma rotina orientada pelo edital.</p>
            <div className="public-home__actions"><Link href={pmpeRoute} className="public-home__button public-home__button--primary"><BookIcon/>Conhecer preparatório<ChevronRightIcon/></Link><Link href="/login" className="public-home__button public-home__button--secondary"><UserIcon/>Já sou aluno<ChevronRightIcon/></Link></div>
            <div className="public-home__hero-features" aria-label="Recursos da plataforma"><span><CheckIcon size={16}/>Aulas por matéria</span><span><CheckIcon size={16}/>Questões comentadas</span><span><CheckIcon size={16}/>Acompanhamento do estudo</span></div>
            <a href="#experiencia" className="public-home__discover">Descubra como é estudar no APROVA <ChevronRightIcon size={17}/></a>
          </div>
          <div className="public-home__hero-art"><FoxArtwork size={560} variant="running" /></div>
        </section>
        <div className="public-home__container public-home__stats" aria-label="Informações do edital de abertura">
          {stats.map(({ value, label, detail, Icon }) => <div className="public-home__stat" key={value}><span className="public-home__icon"><Icon size={30}/></span><div>{label === "Prova prevista em" && <span>{label}</span>}<strong>{value}</strong>{label !== "Prova prevista em" && <span>{label}</span>}<small>{detail}</small></div></div>)}
        </div>
        <section className="public-home__section public-home__trails" id="pmpe" aria-labelledby="trails-title">
          <div className="public-home__container"><div className="public-home__section-head"><h2 id="trails-title">Escolha a sua trilha e conheça a proposta</h2><p>Conheça os cargos, os conteúdos e as condições de acesso ao preparatório.</p></div><div className="public-home__tracks">{careers.map(career => <PublicContestCard href={career.id === "medico" ? pmpeRoute : `#${career.id}`} note={career.id === "medico" ? (pmpeAvailable ? "Preparatório disponível" : "Consulte as condições de acesso") : "Conheça o cargo e o edital"} actionLabel={career.id === "medico" ? "Ver preparatório" : "Ver detalhes do cargo"} key={career.id} title={career.title} description={career.description} image={career.image as "soldado" | "medico"}/>)}</div></div>
        </section>
        <section className="public-home__section public-home__journey" id="experiencia" aria-labelledby="experience-title">
          <div className="public-home__container public-home__journey-layout">
            <div className="public-home__journey-copy">
              <span className="public-home__journey-kicker"><span aria-hidden="true"/> A EXPERIÊNCIA APROVA</span>
              <h2 id="experience-title">Aula, questão, comentário. <span>O estudo faz sentido quando você pratica.</span></h2>
              <p className="public-home__journey-lead">Descubra como funciona uma sessão de estudo. Você lê uma explicação objetiva, escolhe sua resposta e entende o raciocínio por trás da alternativa correta.</p>
              <ol className="public-home__journey-steps">
                <li><span className="public-home__journey-index">01</span><div><strong>Aprenda o essencial</strong><p>Uma aula organizada para chegar ao ponto principal.</p></div></li>
                <li><span className="public-home__journey-index">02</span><div><strong>Coloque à prova</strong><p>Responda à questão e confronte sua compreensão.</p></div></li>
                <li><span className="public-home__journey-index">03</span><div><strong>Entenda o comentário</strong><p>Veja o gabarito explicado e acompanhe seu resultado.</p></div></li>
              </ol>
              <Link href="/preparatorios" className="public-home__journey-link">Conhecer todos os preparatórios <ChevronRightIcon size={18}/></Link>
            </div>
            <div className="public-home__journey-demo">
              <div className="public-home__demo-window-label"><span className="public-home__demo-status" aria-hidden="true"/><span>Prévia interativa</span><span className="public-home__demo-window-tag">Sem cadastro</span></div>
              <StudyDemo />
            </div>
          </div>
        </section>
        <HuBrasilAnnouncement/>
        <section className="public-home__section" id="plataforma" aria-labelledby="benefits-title"><div className="public-home__container"><div className="public-home__section-head"><h2 id="benefits-title">Por que estudar com o APROVA?</h2><p>Conteúdo, prática e acompanhamento para organizar sua preparação.</p></div><div className="public-home__benefits">{benefits.map(({title,text,Icon})=><article className="public-home__benefit" key={title}><span className="public-home__icon"><Icon size={28}/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div></div></section>
        <section className="public-home__section" aria-labelledby="catalog-title"><div className="public-home__container public-home__catalog-callout"><span className="public-home__icon"><BookIcon size={28}/></span><div><h3 id="catalog-title">Seu cargo já está por aqui?</h3><p>Conheça os preparatórios de Trindade e da PMPE. Compare as opções e veja os detalhes do seu curso.</p></div><Link href="/preparatorios" className="public-home__button public-home__button--primary">Ver todos os preparatórios<ChevronRightIcon/></Link></div></section>
        <section className="public-home__section public-home__details" id="cargos" aria-labelledby="careers-title"><div className="public-home__container"><div className="public-home__section-head"><h2 id="careers-title">Informações para a sua escolha</h2><p>Confira a proposta de preparação e consulte os requisitos na banca oficial.</p></div><div className="public-home__career-grid">{careers.map(career=><article className="public-home__career" id={career.id} key={career.id}><span className="public-home__eyebrow">{career.id === "medico" ? (pmpeAvailable ? "Preparatório disponível" : "Consulte o preparatório") : "Concurso PMPE 2026/2027"}</span><h3>{career.title}</h3><p className="public-home__summary">{career.summary}</p><ul>{career.details.map(detail=><li key={detail}>{detail}</li>)}</ul><a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer" className="public-home__text-link">Inscrição no concurso e edital na AOCP<ChevronRightIcon size={17}/></a></article>)}</div><p className="public-home__source">Informações do Edital 001/2026 e do Primeiro Termo de Retificação. Inscrições no concurso até 23/11/2026, às 14h, horário de Brasília. A aquisição do preparatório APROVA não realiza a inscrição no concurso. Datas, vagas e requisitos seguem as publicações oficiais da banca.</p></div></section>
        <section className="public-home__section public-home__help" aria-labelledby="home-help-title"><div className="public-home__container"><div><h2 id="home-help-title">Precisa de orientação?</h2><p>Conheça os recursos no guia de uso ou converse com nosso atendimento.</p></div><div className="public-home__actions"><Link href="/ajuda" className="public-home__button public-home__button--secondary">Abrir guia de uso<ChevronRightIcon/></Link><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer" className="public-home__button public-home__button--primary"><HeadsetSupportIcon/>Falar com atendimento<ChevronRightIcon/></a></div></div></section>
      </main>
    </div>
    <footer className="public-home__footer"><div className="public-home__container"><div className="public-home__footer-grid"><div className="public-home__footer-brand"><PublicBrand/><p>Preparação para concursos com estudo orientado, prática e acompanhamento de progresso.</p></div><nav aria-label="Plataforma"><h2>Plataforma</h2><Link href="/preparatorios">Preparatórios</Link><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Guia de uso</Link><Link href="/ajuda/instalacao">Como instalar</Link><Link href="/termos-de-uso">Termos de uso (minuta)</Link><Link href="/login">Área do aluno</Link></nav><nav aria-label="Concurso PMPE"><h2>Concurso PMPE</h2><a href="#soldado">Soldado QPMG</a><Link href={pmpeRoute}>Oficial Médico</Link><a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer">Portal oficial da AOCP ↗</a></nav><nav aria-label="Atendimento"><h2>Atendimento</h2><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp ↗</a><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></nav></div><div className="public-home__footer-bottom"><span>© {new Date().getFullYear()} APROVA. Todos os direitos reservados.</span><p>O APROVA é uma plataforma independente de preparação. Não realiza inscrições no concurso nem possui vínculo com a PMPE ou com o Instituto AOCP.</p></div></div></footer>
  </div>;
}
