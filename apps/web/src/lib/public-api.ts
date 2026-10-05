const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

export type SupportMessageInput = {
  email: string;
  message: string;
  website?: string;
};

export async function sendSupportMessage(input: SupportMessageInput): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/support`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (response.ok) return;

  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  throw new Error(body?.error ?? "Não foi possível enviar a mensagem agora.");
}
