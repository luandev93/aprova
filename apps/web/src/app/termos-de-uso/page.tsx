import Link from "next/link";
import type { Metadata } from "next";
import { PreparationShell } from "@/components/preparation-shell";
import { platformUseTerms } from "@/lib/platform-use-terms";

export const metadata: Metadata = { title: "Termos de uso — minuta | APROVA", description: "Minuta dos termos de uso APROVA: conta pessoal, acesso e uma sessão ativa por vez.", robots: { index: false, follow: true } };

export default function TermsOfUsePage() {
  return <PreparationShell><Link href="/" className="preparation-public__back">← Página inicial</Link>
    <header className="preparation-public__intro"><span className="preparation-public__eyebrow">Minuta em elaboração · {platformUseTerms.updatedAt}</span><h1>Termos de uso da plataforma</h1><p>Esta minuta registra as condições de acesso à conta. O documento completo ainda está em elaboração e não há solicitação de aceite nesta página.</p></header>
    <section className="preparation-public__access" aria-labelledby="terms-account-title"><h2 id="terms-account-title">Conta pessoal e acesso simultâneo</h2><p>{platformUseTerms.accountRule}</p><h3>Como alternar entre dispositivos</h3><p>{platformUseTerms.deviceGuidance}</p><h3>Proteja suas credenciais</h3><p>Não informe sua senha a outras pessoas, inclusive em mensagens de suporte. Se identificar acesso que não reconhece, altere sua senha e entre em contato com o atendimento.</p><a href="mailto:contato@oaprovado.com.br">Falar com o atendimento</a></section>
    <section className="preparation-public__note"><h2>Documentos e aceites</h2><p>Os Termos de Compra, a Política de Privacidade e os aceites na compra e no primeiro acesso serão apresentados nos respectivos fluxos quando estiverem disponíveis. Esta minuta não substitui esses documentos.</p><Link href="/ajuda/instalacao">Como instalar e acessar o APROVA →</Link></section>
  </PreparationShell>;
}
