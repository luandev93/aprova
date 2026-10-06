import Link from "next/link";
import { PublicBrand } from "@/components/public-brand";
import { BookIcon, ChartIcon, ChevronRightIcon, CommunityHealthIcon, HeadsetSupportIcon, ListIcon, MonitorIcon, TargetIcon, UserIcon, AlertCircleIcon } from "@/components/icons";
import "./public-home.css";

const AOCP_CONTEST_URL = "https://www.institutoaocp.org.br/concursos/714";
const INTEREST_WHATSAPP = "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Quero ser avisado quando a preparação PMPE estiver disponível no APROVA.");
const SUPPORT_WHATSAPP = "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Preciso de ajuda com a plataforma APROVA.");
const SUPPORT_EMAIL = "contato@oaprovado.com.br";
const stats = [
  { value: "1.320", label: "vagas", detail: "Soldado QPMG e cargos de Oficial", Icon: CommunityHealthIcon },
  { value: "R$ 12.937,33", label: "soldo de até", detail: "Consulte os valores de cada cargo", Icon: ChartIcon },
  { value: "21/02/2027", label: "Prova prevista em", detail: "Prepare-se com antecedência", Icon: CalendarIcon },
  { value: "05/10 a 05/11", label: "Inscrições de 2026", detail: "Confira o prazo na banca", Icon: ListIcon },
];
const benefits = [
  { title: "Foco no que cai", text: "Trilhas organizadas a partir do edital e dos conteúdos de cada cargo.", Icon: TargetIcon },
  { title: "Estudo organizado", text: "Aulas por matéria para orientar sua rotina e a próxima revisão.", Icon: ChartIcon },
  { title: "Tecnologia a seu favor", text: "Questões, simulados e acompanhamento da sua evolução.", Icon: MonitorIcon },
  { title: "Ajuda para continuar", text: "Guia de uso da plataforma e canal de atendimento para suas dúvidas.", Icon: HeadsetSupportIcon },
];
const careers = [
  { id: "soldado", title: "Soldado QPMG", image: "soldado", description: "Preparação orientada à prova objetiva e à redação da PMPE.", summary: "1.250 vagas · nível médio · soldo de R$ 5.617,92", details: ["Prova objetiva e redação previstas para 21/02/2027.", "Trilha em desenvolvimento para a matriz do Edital 001/2026.", "Exames de saúde, TAF, avaliação psicológica e investigação social conforme o edital."] },
  { id: "medico", title: "Oficial Médico", image: "medico", description: "Conteúdo específico para a carreira médica na PMPE.", summary: "Clínica Geral · 15 vagas · soldo de R$ 12.937,33", details: ["Prova prevista para 21/02/2027, no turno dos cargos de Oficial.", "Trilha em preparação com conteúdo específico, Saúde Pública e Gestão de Saúde.", "Consulte os requisitos profissionais e militares no edital oficial."] },
];
function CalendarIcon({ size = 24 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h2M12 14h2M7 18h2M12 18h2"/></svg>;
}
function BellIcon({ size = 22 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a2 2 0 0 0-2 2v.3A6 6 0 0 0 6 10v5l-2 3h16l-2-3v-5a6 6 0 0 0-4-5.7V4a2 2 0 0 0-2-2Zm-2 18a2 2 0 0 0 4 0Z"/></svg>;
}
/** Line artwork derived in vector from the running pose of the reference. */
function HomeFox() {
  return <svg viewBox="0 0 560 330" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M210 77C194 28 159 30 117 45 67 63 34 38 20 9c-8 35 0 67 33 81 38 17 65-7 97-21 24-10 39-4 52 8"/>
    <path d="m21 17 5 28M70 49l19 6-12 4 17 4-15 5 13 4-13 4 11 4-16 3M61 94l-13-4"/>
    <path d="M213 79c20-29 65-31 109-13l38 11 43 18 24-2-10-10 22 5-13-12 21 5c-18-23-16-46-13-61l24 35 5-31 31 44 19 29 29 16 14 10-12 10-39 5-27 11-17 15"/>
    <path d="m443 36 2 24 15 15M443 69l20 15M498 94l9 4M531 113l15 3M477 126l-14 10 17-3-18 11 13-2-21 12"/>
    <path d="M219 75c-34 14-44 49-30 77l-10-4 11 19-15-7 12 22 35 51 33 15 8 22-20 3-17-12-29-39-13-11M266 90c33 18 55 55 42 88-8 22-30 29-51 24M297 166l-3 24-14 13"/>
    <path d="M334 110c28 10 56 9 81 2M463 153c-14 28-47 46-77 58l-35 20-14 26 17 31-8 15-18-2-26-41 13-39 25-35M369 232l24 19 25 4 34 35-25 1-25-25-28 3"/>
    <path d="M262 203c26 12 54 5 71-14M186 117l14 6M288 210l-7 12"/>
  </svg>;
}
export function PublicHome() {
  return <div className="public-home">
    <div className="public-home__masthead">
      <header className="public-home__container public-home__header">
        <Link href="/" className="public-home__brand-link" aria-label="APROVA — página inicial"><PublicBrand /></Link>
        <nav aria-label="Acesso à plataforma"><Link href="/login" className="public-home__login"><UserIcon size={21}/>Entrar</Link></nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <section className="public-home__container public-home__hero" aria-labelledby="home-title">
          <div className="public-home__hero-copy">
            <span className="public-home__badge"><AlertCircleIcon size={17}/><strong>EDITAL PUBLICADO</strong><span>·</span>PMPE 2026/2027</span>
            <h1 id="home-title"><span className="public-home__vacancies">1.320</span> vagas.<br/>Uma preparação que<br className="public-home__desktop-break"/> começa pelo que <span>realmente cai.</span></h1>
            <p className="public-home__lead">Trilhas em preparação para Soldado QPMG e Oficial Médico da PMPE. Estude com foco, tecnologia e uma rotina orientada pelo edital.</p>
            <div className="public-home__actions"><a href={INTEREST_WHATSAPP} target="_blank" rel="noopener noreferrer" className="public-home__button public-home__button--primary"><BellIcon/>Quero ser avisado<ChevronRightIcon/></a><Link href="/login" className="public-home__button public-home__button--secondary"><UserIcon/>Já sou aluno<ChevronRightIcon/></Link></div>
          </div>
          <div className="public-home__hero-art"><HomeFox /></div>
        </section>
        <div className="public-home__container public-home__stats" aria-label="Informações do edital de abertura">
          {stats.map(({ value, label, detail, Icon }) => <div className="public-home__stat" key={value}><span className="public-home__icon"><Icon size={30}/></span><div>{label === "Prova prevista em" && <span>{label}</span>}<strong>{value}</strong>{label !== "Prova prevista em" && <span>{label}</span>}<small>{detail}</small></div></div>)}
        </div>
        <section className="public-home__section public-home__trails" id="pmpe" aria-labelledby="trails-title">
          <div className="public-home__container"><div className="public-home__section-head"><h2 id="trails-title">Escolha a sua trilha e conheça a proposta</h2><p>Preparação direcionada ao edital da PMPE. Trilhas em desenvolvimento.</p></div><div className="public-home__tracks">{careers.map(career => <a href={`#${career.id}`} key={career.id} className={`public-home__track public-home__track--${career.image}`}><div><h3>{career.title}</h3><p>{career.description}</p></div><span className="public-home__track-arrow"><ChevronRightIcon size={22}/></span></a>)}</div></div>
        </section>
        <section className="public-home__section" id="plataforma" aria-labelledby="benefits-title"><div className="public-home__container"><div className="public-home__section-head"><h2 id="benefits-title">Por que estudar com o APROVA?</h2><p>Conteúdo, prática e acompanhamento para organizar sua preparação.</p></div><div className="public-home__benefits">{benefits.map(({title,text,Icon})=><article className="public-home__benefit" key={title}><span className="public-home__icon"><Icon size={28}/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div><div className="public-home__callout"><span className="public-home__icon"><BookIcon size={27}/></span><div><h3>Conheça a experiência antes de escolher.</h3><p>Leia uma aula, responda uma questão e veja o progresso em um exemplo interativo.</p></div><Link href="/demonstracao" className="public-home__button public-home__button--primary">Ver demonstração<ChevronRightIcon/></Link></div></div></section>
        <section className="public-home__section public-home__details" id="cargos" aria-labelledby="careers-title"><div className="public-home__container"><div className="public-home__section-head"><h2 id="careers-title">Informações para a sua escolha</h2><p>Confira a proposta de preparação e consulte os requisitos na banca oficial.</p></div><div className="public-home__career-grid">{careers.map(career=><article className="public-home__career" id={career.id} key={career.id}><span className="public-home__eyebrow">Trilha em preparação</span><h3>{career.title}</h3><p className="public-home__summary">{career.summary}</p><ul>{career.details.map(detail=><li key={detail}>{detail}</li>)}</ul><a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer" className="public-home__text-link">Consultar edital e inscrições na AOCP<ChevronRightIcon size={17}/></a></article>)}</div><p className="public-home__source">Informações baseadas no Edital de Abertura 001/2026. Datas, vagas e requisitos estão sujeitos às publicações oficiais da banca.</p></div></section>
        <section className="public-home__section public-home__help" aria-labelledby="home-help-title"><div className="public-home__container"><div><h2 id="home-help-title">Precisa de orientação?</h2><p>Conheça os recursos no guia de uso ou converse com nosso atendimento.</p></div><div className="public-home__actions"><Link href="/ajuda" className="public-home__button public-home__button--secondary">Abrir guia de uso<ChevronRightIcon/></Link><a href={INTEREST_WHATSAPP} target="_blank" rel="noopener noreferrer" className="public-home__button public-home__button--primary"><BellIcon/>Quero ser avisado<ChevronRightIcon/></a></div></div></section>
      </main>
    </div>
    <footer className="public-home__footer"><div className="public-home__container"><div className="public-home__footer-grid"><div className="public-home__footer-brand"><PublicBrand/><p>Preparação para concursos com estudo orientado, prática e acompanhamento de progresso.</p></div><nav aria-label="Plataforma"><h2>Plataforma</h2><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Guia de uso</Link><Link href="/login">Área do aluno</Link></nav><nav aria-label="Concurso PMPE"><h2>Concurso PMPE</h2><a href="#soldado">Soldado QPMG</a><a href="#medico">Oficial Médico</a><a href={AOCP_CONTEST_URL} target="_blank" rel="noopener noreferrer">Portal oficial da AOCP ↗</a></nav><nav aria-label="Atendimento"><h2>Atendimento</h2><a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp ↗</a><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></nav></div><div className="public-home__footer-bottom"><span>© {new Date().getFullYear()} APROVA. Todos os direitos reservados.</span><p>O APROVA é uma plataforma independente de preparação. Não realiza inscrições no concurso nem possui vínculo com a PMPE ou com o Instituto AOCP.</p></div></div></footer>
  </div>;
}
