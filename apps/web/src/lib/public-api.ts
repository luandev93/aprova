import { publicPreparations } from "@/lib/public-catalog";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type SupportMessageInput = { email: string; message: string; website?: string };
export type PublicOffer = {
  course_slug: string; course_title: string; module_id: string; amount_cents: number; currency: "BRL";
  exam_date: string; access_end_date: string; purchase_terms_version: string; privacy_policy_version: string;
};

export async function sendSupportMessage(input: SupportMessageInput): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/support`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  if (response.ok) return;
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  throw new Error(body?.error ?? "Não foi possível enviar a mensagem agora.");
}

export async function getPublicOffer(courseSlug: string): Promise<PublicOffer | null> {
  if (publicPreparations.some(course => course.slug === courseSlug && course.salesStatus === "closed")) return null;
  const response = await fetch(`${API_BASE_URL}/api/public/offers/${encodeURIComponent(courseSlug)}`, { cache: "no-store" });
  if (response.status === 404 || response.status === 503) return null;
  if (!response.ok) throw new Error("Não foi possível consultar a oferta agora.");
  const offer = await response.json() as PublicOffer;
  // A malformed or mismatched response must never advertise a purchasable course.
  if (offer.course_slug !== courseSlug || !Number.isSafeInteger(offer.amount_cents) || offer.amount_cents <= 0 || offer.currency !== "BRL" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(offer.module_id ?? "") ||
      !offer.purchase_terms_version?.trim() || !offer.privacy_policy_version?.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(offer.exam_date ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(offer.access_end_date ?? "") ||
      !Number.isFinite(Date.parse(offer.exam_date)) || !Number.isFinite(Date.parse(offer.access_end_date))) return null;
  return offer;
}
