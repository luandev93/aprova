import Link from "next/link";
import type { ReactNode } from "react";
import { PublicBrand } from "@/components/public-brand";
import "./preparation-catalog.css";

export function PreparationShell({ children }: { children: ReactNode }) {
  return <div className="preparation-public"><header className="preparation-public__container preparation-public__header"><Link href="/" aria-label="O APROVADO — página inicial"><PublicBrand/></Link><nav aria-label="Navegação pública"><Link href="/preparatorios">Preparatórios</Link><Link href="/login" className="preparation-public__login">Entrar</Link></nav></header><main className="preparation-public__container" id="main-content" tabIndex={-1}>{children}</main><footer className="preparation-public__footer"><div className="preparation-public__container"><PublicBrand/><nav aria-label="Informações da plataforma"><Link href="/">Página inicial</Link><Link href="/preparatorios">Preparatórios</Link><Link href="/demonstracao">Demonstração</Link><Link href="/ajuda">Guia de uso</Link><Link href="/ajuda/instalacao">Como instalar</Link><Link href="/termos-de-uso">Termos de uso (minuta)</Link><a href="mailto:contato@oaprovado.com.br">Atendimento</a></nav><p>© {new Date().getFullYear()} APROVA. Plataforma independente de preparação para concursos. A inscrição no concurso é feita diretamente na banca organizadora.</p></div></footer></div>;
}
