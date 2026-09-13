export const commercialConfig = {
  basePrice: 150,
  partnerDiscountPercent: 10,
  access: {
    rule: "Até 31 de dezembro do ano correspondente ao concurso",
    trindade2026: "31/12/2026",
  },
  pix: {
    enabled: true,
    holder: "LUAN DELMONDES FEITOSA",
    key: "7e69bd3a-5ee3-4d89-8084-f22fd95381cf",
    keyType: "Chave aleatória",
  },
  card: {
    enabled: false,
    provider: "Asaas",
    status: "PLANEJADO",
  },
} as const;

export const discountedPrice =
  commercialConfig.basePrice * (1 - commercialConfig.partnerDiscountPercent / 100);

export function formatBRL(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export const pixPaymentInstructions = [
  "Pagamento via PIX — APROVA",
  `Titular: ${commercialConfig.pix.holder}`,
  `${commercialConfig.pix.keyType}: ${commercialConfig.pix.key}`,
  `Valor padrão: ${formatBRL(commercialConfig.basePrice)}`,
  `Com cupom do parceiro de ${commercialConfig.partnerDiscountPercent}%: ${formatBRL(discountedPrice)}`,
  "Após o pagamento, envie o comprovante. Para preparatórios sob encomenda, o prazo de até 48 horas começa a contar a partir do envio do comprovante.",
].join("\n");
