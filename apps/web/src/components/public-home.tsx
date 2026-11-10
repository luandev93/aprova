import Link from "next/link";
import { FoxArtwork } from "@/components/fox-artwork";
import { PublicBrand } from "@/components/public-brand";
import { BookIcon, ChartIcon, ChevronRightIcon, HeadsetSupportIcon, MonitorIcon, TargetIcon, UserIcon } from "@/components/icons";
import "./public-home.css";

const SUPPORT = "https://wa.me/5587992017029?text=" + encodeURIComponent("Olá! Preciso de orientação sobre os preparatórios e o acesso ao APROVA.");
const resources = [
  { title: "Aulas por matéria", text: "Encontre o conteúdo do seu curso organizado em matérias e aulas. Retome o estudo na área do aluno.", Icon: BookIcon },
  { title: "Questões comentadas", text: "Pratique as questões liberadas no seu curso e consulte a correção e as explicações.", Icon: TargetIcon },
  { title: "Simulados", text: "Monte simulados com as questões disponíveis e consulte os resultados para orientar a revisão.", Icon: MonitorIcon },
  { title: "Acompanhamento de progresso", text: "Acompanhe aulas concluídas, respostas e desempenho para planejar os próximos estudos.", Icon: ChartIcon },
];
export function PublicHome() {
  return <div className="public-home"><div className="public-home__masthead">
    <header className="public-home__container public-home__header">
      <Link href="/" className="public-home__brand-link" aria-label="APROVA — página inicial"><PublicBrand/></Link>
      <nav aria-label="Acesso à plataforma"><Link href="/login" className="public-home__login"><UserIcon size={21}/>Entrar</Link></nav>
    </header>
    <main id="main-content" tabIndex={-1}>
      <section className="public-home__container public-home__hero" aria-labelledby="home-title">
        <div className="public-home__hero-copy"><span className="public-home__badge"><BookIcon size={17}/><strong>APROVA</strong><span>·</span>Preparação para concursos</span>
          <h1 id="home-title">Menos tempo procurando.<br/>Mais tempo <span>estudando.</span></h1>
          <p className="public-home__lead">Aulas, questões comentadas, simulados e progresso em um só lugar. Conheça os preparatórios e encontre o conteúdo liberado para o seu curso.</p>
          <div className="public-home__actions"><Link href="/preparatorios" className="public-home__button public-home__button--primary">Conhecer preparatórios<ChevronRightIcon/></Link><Link href="/login" className="public-home__button public-home__button--secondary"><UserIcon/>Acessar meus estudos<ChevronRightIcon/></Link></div>
        </div><div className="public-home__hero-art"><FoxArtwork size={560} variant="running"/></div>
      </section>
      <section className="public-home__section" id="plataforma" aria-labelledby="resources-title"><div className="public-home__container">
        <div className="public-home__section-head"><h2 id="resources-title">Uma rotina de estudo que você acompanha</h2><p>Recursos da plataforma, conforme o conteúdo e o acesso liberados em cada curso.</p></div>
        <div className="public-home__benefits">{resources.map(({title,text,Icon})=><article className="public-home__benefit" key={title}><span className="public-home__icon"><Icon size={28}/></span><div><h3>{title}</h3><p>{text}</p></div></article>)}</div>
        <div className="public-home__callout"><span className="public-home__icon"><BookIcon size={27}/></span><div><h3>Experimente a organização dos estudos</h3><p>Explore uma aula, uma questão e o progresso em uma demonstração com dados de exemplo.</p></div><Link href="/demonstracao" className="public-home__button public-home__button--primary">Ver demonstração<ChevronRightIcon/></Link></div>
      </div></section>
      <section className="public-home__section" aria-labelledby="catalog-title"><div className="public-home__container public-home__catalog-callout"><span className="public-home__icon"><BookIcon size={28}/></span><div><h2 id="catalog-title">Encontre a preparação para o seu cargo</h2><p>Consulte os preparatórios de Trindade e Exu. Veja a proposta de cada curso e confirme as condições de acesso.</p></div><Link href="/preparatorios" className="public-home__button public-home__button--primary">Ver preparatórios<ChevronRightIcon/></Link></div></section>
      <section className="public-home__section public-home__details" id="pmpe" aria-labelledby="pmpe-title"><div className="public-home__container"><div className="public-home__section-head"><h2 id="pmpe-title">PMPE e conteúdo médico</h2><p>A disponibilidade depende da liberação do curso. O material Harrison&apos;s 20th permanece em revisão e não está disponível aos alunos.</p></div><p>Consulte as opções de preparação e as condições de acesso com o atendimento. A matrícula em outro curso não libera conteúdo da PMPE.</p><a href={SUPPORT} target="_blank" rel="noopener noreferrer" className="public-home__text-link">Consultar atendimento<ChevronRightIcon size={17}/></a></div></section>
      <section className="public-home__section public-home__help" aria-labelledby="help-title"><div className="public-home__container"><div><h2 id="help-title">Continue seus estudos onde estiver</h2><p>Use no celular ou computador. Consulte o guia para instalar o APROVA e tirar dúvidas sobre a plataforma.</p></div><div className="public-home__actions"><Link href="/ajuda/instalacao" className="public-home__button public-home__button--secondary"><MonitorIcon/>Como instalar<ChevronRightIcon/></Link><Link href="/ajuda" className="public-home__button public-home__button--primary"><HeadsetSupportIcon/>Guia de uso<ChevronRightIcon/></Link></div></div></section>
    </main></div>
    <footer className="public-home__footer"><div className="public-home__container"><div className="public-home__footer-grid"><div className="public-home__footer-brand"><PublicBrand/><p>Preparação para concursos com estudo orientado, prática e acompanhamento de progresso.</p></div><nav aria-label="Plataforma"><h2>Plataforma</h2><Link href="/preparatorios">Preparatórios</Link><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Guia de uso</Link><Link href="/ajuda/instalacao">Como instalar</Link><Link href="/termos-de-uso">Termos de uso</Link><Link href="/login">Área do aluno</Link></nav><nav aria-label="Preparação PMPE"><h2>PMPE</h2><a href="#pmpe">Disponibilidade do conteúdo</a></nav><nav aria-label="Atendimento"><h2>Atendimento</h2><a href={SUPPORT} target="_blank" rel="noopener noreferrer">Fale pelo WhatsApp ↗</a><a href="mailto:contato@oaprovado.com.br">contato@oaprovado.com.br</a></nav></div><div className="public-home__footer-bottom"><span>© {new Date().getFullYear()} APROVA. Todos os direitos reservados.</span><p>Plataforma independente de preparação. As inscrições em concursos são feitas nos canais oficiais de cada organizadora.</p></div></div></footer>
  </div>;
}
