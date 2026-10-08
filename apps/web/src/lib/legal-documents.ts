import legalDocumentsData from "@/content/legal-documents.json";

export type LegalDocumentType = "purchase_terms" | "platform_terms" | "privacy_policy";
export type LegalDocument = {
  type: LegalDocumentType;
  version: string;
  title: string;
  intro: string;
  sha256: string;
  sections: { heading: string; paragraphs: string[] }[];
};

export const legalDocuments = legalDocumentsData as LegalDocument[];
export function getLegalDocument(type: LegalDocumentType): LegalDocument {
  const document = legalDocuments.find((item) => item.type === type);
  if (!document) throw new Error(`missing legal document: ${type}`);
  return document;
}
