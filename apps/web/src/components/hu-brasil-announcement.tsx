import Link from "next/link";
import { ChevronRightIcon, CommunityHealthIcon, TargetIcon } from "@/components/icons";
import { huBrasilPreview } from "@/lib/hu-brasil-preview";
import "./hu-brasil.css";

export function HuBrasilAnnouncement() {
  return <section className="public-home__section" aria-labelledby="hu-announcement-title"><div className="public-home__container hu-announcement">
    <div className="hu-announcement__copy"><span className="hu-announcement__badge">No radar · concurso em planejamento</span><h2 id="hu-announcement-title">EBSERH / HU Brasil</h2><p className="hu-announcement__headline">Seu próximo passo pode começar antes do edital.</p><p>Está de olho em uma carreira nos hospitais universitários? Conheça a prévia do novo concurso e use esse tempo para organizar sua preparação.</p><Link href={huBrasilPreview.route} className="hu-announcement__button">Conhecer a prévia<ChevronRightIcon size={20}/></Link></div>
    <div className="hu-announcement__aside"><CommunityHealthIcon size={54}/><div><strong>Antecipação vira rotina.</strong><span>Defina seu foco. Reserve tempo para estudar. Conheça os recursos do APROVA.</span></div><p><TargetIcon size={18}/> Cargos, vagas e datas a confirmar no edital.</p></div>
  </div></section>;
}
