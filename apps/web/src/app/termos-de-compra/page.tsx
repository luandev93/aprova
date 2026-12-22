import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal-document";
import { getLegalDocument } from "@/lib/legal-documents";
export const metadata: Metadata = { title: "Termos de Compra | O APROVADO", description: "Condições de compra e prazo de acesso aos preparatórios APROVA." };
export default function PurchaseTermsPage() { return <LegalDocumentPage document={getLegalDocument("purchase_terms")} />; }
