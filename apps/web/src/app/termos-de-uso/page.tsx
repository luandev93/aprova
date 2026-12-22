import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal-document";
import { getLegalDocument } from "@/lib/legal-documents";
export const metadata: Metadata = { title: "Termos de Uso | O APROVADO", description: "Condições de uso da conta e da plataforma APROVA." };
export default function TermsOfUsePage() { return <LegalDocumentPage document={getLegalDocument("platform_terms")} />; }
