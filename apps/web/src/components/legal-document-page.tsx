import Link from "next/link";

import type { LegalDocumentContent } from "@/data/legal-documents";

export function LegalDocumentPage({ document }: { document: LegalDocumentContent }) {
  return (
    <main className="min-h-dvh bg-[var(--background)] px-4 py-8 text-[var(--foreground)] sm:px-6">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="text-sm font-semibold text-blue-700 hover:underline dark:text-blue-300">
            ← Voltar ao APROVA
          </Link>
          <span className="rounded-full border border-black/10 px-3 py-1 text-xs opacity-60 dark:border-white/20">
            Versão {document.version} • vigência {document.effectiveDate}
          </span>
        </div>

        <article className="rounded-2xl border border-black/10 bg-[var(--surface)] p-5 shadow-sm dark:border-white/15 sm:p-8">
          <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">APROVA</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">{document.title}</h1>
          <p className="mt-3 text-sm leading-6 opacity-65">{document.summary}</p>

          <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/[0.06] p-4 text-sm leading-6">
            <strong className="text-amber-800 dark:text-amber-300">Minuta operacional v{document.version}.</strong>{" "}
            Este texto está estruturado para o produto e para o registro técnico de aceite, mas deve passar por revisão jurídica antes da publicação comercial definitiva.
          </div>

          <div className="mt-8 space-y-8">
            {document.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-semibold">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-3 text-sm leading-7 opacity-80">
                    {paragraph}
                  </p>
                ))}
                {section.items && (
                  <ul className="mt-3 space-y-2 text-sm leading-7">
                    {section.items.map((item) => (
                      <li key={item} className="flex gap-3">
                        <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                        <span className="opacity-80">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
