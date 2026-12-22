import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal-document";
import { getLegalDocument } from "@/lib/legal-documents";
export const metadata: Metadata = { title: "Política de Privacidade | O APROVADO", description: "Política de Privacidade do APROVA." };
export default function PrivacyPage() { return <LegalDocumentPage document={getLegalDocument("privacy_policy")} />; }
