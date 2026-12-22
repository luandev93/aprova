import Link from "next/link";
import type { Metadata } from "next";
import { PreparationShell } from "@/components/preparation-shell";
import { huBrasilPreview } from "@/lib/hu-brasil-preview";
import "@/components/hu-brasil.css";

export const metadata: Metadata = {
  title: "Prévia EBSERH / HU Brasil | O APROVADO",
  description: "Veja a prévia do novo concurso EBSERH/HU Brasil, acompanhe as fontes e conheça a experiência de estudo do APROVADO.",
};

export default function HuBrasilPreviewPage() {
  return <PreparationShell><Link href="/" className="preparation-public__back">← Página inicial</Link>
    <header className="hu-preview__hero"><span className="preparation-public__eyebrow">Prévia · EBSERH / HU Brasil</span><h1>Antes do edital, existe tempo para construir sua preparação.</h1><p>Se os hospitais universitários estão no seu radar, comece definindo seu objetivo e uma rotina de estudo. Conheça o que já foi noticiado e os recursos que O APROVADO oferece.</p></header>
    <section className="hu-preview__status" aria-labelledby="hu-status-title"><h2 id="hu-status-title">Novo concurso em planejamento</h2><p>A imprensa especializada noticia movimentações para um novo concurso. A definição da comissão e os estudos preparatórios não equivalem à abertura de inscrições. Cargos, vagas, requisitos e cronograma devem ser confirmados nas publicações oficiais.</p></section>
    <section aria-labelledby="hu-start-title"><h2 id="hu-start-title">Faça esse tempo trabalhar a seu favor</h2><div className="hu-preview__steps">
      <article><h3>Escolha seu objetivo</h3><p>Identifique a carreira e a região que fazem sentido para você. A elegibilidade depende dos requisitos do futuro edital.</p></article>
      <article><h3>Construa uma rotina</h3><p>Reserve horários para leitura, prática e revisão. Uma rotina possível hoje ajuda a manter a continuidade depois.</p></article>
      <article><h3>Experimente a plataforma</h3><p>Veja uma aula, responda questões de exemplo e conheça o acompanhamento de progresso na demonstração pública.</p></article>
    </div></section>
    <section className="hu-preview__interest" aria-labelledby="hu-interest-title"><div><h2 id="hu-interest-title">Quer conhecer a preparação quando estiver disponível?</h2><p>Converse com nosso atendimento pelo WhatsApp e conte qual cargo você procura. A preparação específica para EBSERH/HU Brasil ainda não está disponível para compra; conteúdos e condições serão apresentados quando a proposta estiver definida.</p></div><div><a href={huBrasilPreview.interestUrl} target="_blank" rel="noopener noreferrer" className="preparation-public__button preparation-public__button--primary">Tenho interesse na preparação ↗</a><Link href="/demonstracao" className="preparation-public__button">Experimentar a demonstração</Link></div></section>
    <section className="hu-preview__sources" aria-labelledby="hu-sources-title"><h2 id="hu-sources-title">Acompanhe as informações na origem</h2><ul><li><a href={huBrasilPreview.officialUrl} target="_blank" rel="noopener noreferrer">Portal oficial de concursos HU Brasil ↗</a><br/>Consulte editais, comunicados e processos já publicados.</li><li><a href={huBrasilPreview.newsUrl} target="_blank" rel="noopener noreferrer">Notícia sobre o planejamento — Folha Dirigida / Qconcursos ↗</a><br/>Publicada em 06/10/2026. Fonte jornalística; não substitui o edital.</li></ul><small>Prévia revisada em {huBrasilPreview.reviewedAt}. O APROVADO é independente e não possui vínculo com a EBSERH/HU Brasil ou com as bancas organizadoras.</small></section>
  </PreparationShell>;
}
