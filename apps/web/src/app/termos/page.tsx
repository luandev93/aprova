import { LegalDocumentPage } from "@/components/legal-document-page";
import { termsUser } from "@/data/legal-documents";

export default function TermsPage() {
  return <LegalDocumentPage document={termsUser} />;
}
