import { PublicContestCard } from "@/components/public-contest-card";
import { huBrasilPreview } from "@/lib/hu-brasil-preview";

export function HuBrasilAnnouncement() {
  return <section className="public-home__section public-home__trails" aria-labelledby="hu-announcement-title"><div className="public-home__container">
    <div className="public-home__section-head"><h2 id="hu-announcement-title">O próximo concurso já está no radar.</h2><p>Use o tempo antes do edital para organizar sua preparação.</p></div>
    <PublicContestCard href={huBrasilPreview.route} title="EBSERH / HU Brasil" image="hu-brasil" eyebrow="Prévia · novo concurso" description="Seu próximo passo pode começar antes do edital." note="Concurso em planejamento. Cargos, vagas e datas a confirmar." actionLabel="Conhecer a prévia"/>
  </div></section>;
}
