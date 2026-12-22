import Link from "next/link";
import type { Metadata } from "next";
import { ProfessionIcon } from "@/components/profession-icon";
import { ChevronRightIcon } from "@/components/icons";
import { PreparationShell } from "@/components/preparation-shell";
import { listedPreparations, preparationBoardLabel } from "@/lib/public-catalog";

export const metadata: Metadata = { title: "Preparatórios | O APROVADO", description: "Conheça os preparatórios d’O APROVADO, focados no cargo e na banca, e veja os detalhes de cada um." };
export default function PreparationsPage() {
  return <PreparationShell><div className="preparation-public__intro"><Link href="/" className="preparation-public__back">← Página inicial</Link><span className="preparation-public__eyebrow">Encontre sua preparação</span><h1>O próximo passo começa pelo seu cargo.</h1><p>Conheça os preparatórios disponíveis. Abra o curso para ver a proposta de estudo e consultar as condições de acesso.</p><div className="preparation-public__intro-links"><Link href="/demonstracao">Experimentar a demonstração →</Link><Link href="/ajuda">Como funciona a plataforma →</Link></div></div><section aria-labelledby="preparation-list-title"><h2 id="preparation-list-title">Preparatórios por cargo e banca</h2><div className="preparation-public__grid">{listedPreparations.map(course=><article className="preparation-public__card" key={course.slug}><div className="preparation-public__card-top"><span className="preparation-public__icon"><ProfessionIcon slug={course.slug} name={course.title} size={28}/></span><span className="preparation-public__area">{course.area}</span></div><p className="preparation-public__location">{preparationBoardLabel(course)} · {course.edition}</p><h3>{course.title}</h3><p className="preparation-public__description">{course.description}</p><Link className="preparation-public__button" href={`/preparatorios/${course.slug}`} aria-label={`Ver detalhes: ${course.title} — ${preparationBoardLabel(course)}`}>Ver detalhes do preparatório<ChevronRightIcon size={18}/></Link></article>)}</div></section></PreparationShell>;
}
