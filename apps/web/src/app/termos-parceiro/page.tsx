import { LegalDocumentPage } from "@/components/legal-document-page";
import { termsPartner } from "@/data/legal-documents";

export default function PartnerTermsPage() {
  return <LegalDocumentPage document={termsPartner} />;
}
