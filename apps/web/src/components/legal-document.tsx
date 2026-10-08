import Link from "next/link";
import { PreparationShell } from "@/components/preparation-shell";
import type { LegalDocument } from "@/lib/legal-documents";

export function LegalDocumentPage({ document }: { document: LegalDocument }) {
  return <PreparationShell>
    <Link href="/" className="preparation-public__back">← Página inicial</Link>
    <header className="preparation-public__intro">
      <span className="preparation-public__eyebrow">Versão {document.version}</span>
      <h1>{document.title}</h1><p>{document.intro}</p>
    </header>
    {document.sections.map((section) => <section key={section.heading} className="preparation-public__note">
      <h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <section className="preparation-public__note"><h2>Documentos relacionados</h2><p><Link href="/termos-de-compra">Termos de Compra</Link> · <Link href="/termos-de-uso">Termos de Uso</Link> · <Link href="/privacidade">Política de Privacidade</Link></p><p>Contato: <a href="mailto:contato@oaprovado.com.br">contato@oaprovado.com.br</a></p></section>
  </PreparationShell>;
}
