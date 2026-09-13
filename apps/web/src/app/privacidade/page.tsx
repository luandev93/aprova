import { LegalDocumentPage } from "@/components/legal-document-page";
import { privacyPolicy } from "@/data/legal-documents";

export default function PrivacyPage() {
  return <LegalDocumentPage document={privacyPolicy} />;
}
