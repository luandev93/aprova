"use client";

import { useState } from "react";

import {
  commercialConfig,
  discountedPrice,
  formatBRL,
  pixPaymentInstructions,
} from "@/data/commercial-config";

export function PartnerPaymentCard() {
  const [copyLabel, setCopyLabel] = useState("Copiar chave PIX");
  const [instructionsLabel, setInstructionsLabel] = useState("Copiar instruções");

  async function copyPix() {
    await navigator.clipboard.writeText(commercialConfig.pix.key);
    setCopyLabel("Chave copiada");
    window.setTimeout(() => setCopyLabel("Copiar chave PIX"), 1800);
  }

  async function copyInstructions() {
    await navigator.clipboard.writeText(pixPaymentInstructions);
    setInstructionsLabel("Instruções copiadas");
    window.setTimeout(() => setInstructionsLabel("Copiar instruções"), 1800);
  }

  return (
    <section className="space-y-3">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Recebimento do APROVA</p>
        <h2 className="mt-1 text-lg font-semibold">Dados para pagamento</h2>
        <p className="mt-1 text-xs opacity-60">
          Use estes dados somente para pagamentos de clientes do APROVA. A chave PIX cadastrada no perfil do parceiro continua separada e é destinada a futuros repasses ao parceiro.
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <span className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">PIX APROVA</span>
              <strong className="mt-2 block text-sm">{commercialConfig.pix.holder}</strong>
              <span className="mt-1 block text-xs opacity-55">{commercialConfig.pix.keyType}</span>
              <code className="mt-2 block break-all rounded-lg bg-black/[0.04] px-3 py-2 text-xs dark:bg-white/[0.06]">
                {commercialConfig.pix.key}
              </code>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button type="button" onClick={() => void copyPix()} className="rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
                {copyLabel}
              </button>
              <button type="button" onClick={() => void copyInstructions()} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">
                {instructionsLabel}
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-black/10 p-3 dark:border-white/15">
              <span className="text-xs opacity-55">Valor padrão</span>
              <strong className="mt-1 block">{formatBRL(commercialConfig.basePrice)}</strong>
            </div>
            <div className="rounded-lg border border-black/10 p-3 dark:border-white/15">
              <span className="text-xs opacity-55">Com cupom de {commercialConfig.partnerDiscountPercent}%</span>
              <strong className="mt-1 block text-blue-700 dark:text-blue-300">{formatBRL(discountedPrice)}</strong>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 opacity-65">
            Após o pagamento, o cliente deve enviar o comprovante. Para preparatórios sob encomenda, o prazo de até 48 horas começa a contar a partir do envio desse comprovante.
          </p>
        </div>

        <div className="rounded-xl border border-black/10 p-5 dark:border-white/20">
          <span className="text-xs font-semibold uppercase tracking-wide opacity-55">Cartão de crédito</span>
          <h3 className="mt-2 font-semibold">Integração planejada via {commercialConfig.card.provider}</h3>
          <p className="mt-2 text-sm leading-6 opacity-70">
            O pagamento por cartão ainda não está ativo. Quando liberado, o cliente será direcionado para um checkout seguro do intermediador, sem o APROVA armazenar número do cartão, validade ou CVV.
          </p>
          <span className="mt-3 inline-flex rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            Não oferecer ainda
          </span>
        </div>
      </div>
    </section>
  );
}
