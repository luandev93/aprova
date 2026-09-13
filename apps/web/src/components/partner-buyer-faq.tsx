"use client";

import { useMemo, useState } from "react";

import { commercialConfig, discountedPrice, formatBRL } from "@/data/commercial-config";

type FAQCategory = "VALORES" | "PRODUTO" | "ACESSO" | "ENTREGA";

type FAQItem = {
  category: FAQCategory;
  question: string;
  answer: string;
};

const categories: { key: FAQCategory; label: string }[] = [
  { key: "VALORES", label: "Valores" },
  { key: "PRODUTO", label: "Como funciona" },
  { key: "ACESSO", label: "Acesso" },
  { key: "ENTREGA", label: "Disponibilidade" },
];

const faqItems: FAQItem[] = [
  {
    category: "VALORES",
    question: "Quanto custa o preparatório APROVA?",
    answer: `O valor padrão do preparatório é ${formatBRL(commercialConfig.basePrice)}.`,
  },
  {
    category: "VALORES",
    question: "Tem desconto?",
    answer: `Sim. Comprando com o cupom pessoal de um parceiro APROVA, o cliente recebe ${commercialConfig.partnerDiscountPercent}% de desconto. O valor passa de ${formatBRL(commercialConfig.basePrice)} para ${formatBRL(discountedPrice)}.`,
  },
  {
    category: "VALORES",
    question: "O cupom pode ser usado em qualquer preparatório?",
    answer: `O cupom pessoal do parceiro concede ${commercialConfig.partnerDiscountPercent}% de desconto nas ofertas em que o APROVA autorizar seu uso. O parceiro não pode alterar o percentual ou criar descontos adicionais por conta própria.`,
  },
  {
    category: "VALORES",
    question: "Como faço o pagamento?",
    answer: `Neste momento, o pagamento é feito via PIX diretamente para o APROVA. Titular: ${commercialConfig.pix.holder}. ${commercialConfig.pix.keyType}: ${commercialConfig.pix.key}. Depois do pagamento, envie o comprovante.`,
  },
  {
    category: "VALORES",
    question: "Posso pagar com cartão de crédito?",
    answer: `Ainda não. A integração de cartão está planejada via ${commercialConfig.card.provider}, mas só deve ser oferecida quando o checkout estiver oficialmente ativo no APROVA.`,
  },
  {
    category: "PRODUTO",
    question: "O que eu recebo ao comprar?",
    answer: "Você recebe acesso a uma trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões relacionadas aos temas mais recorrentes em provas.",
  },
  {
    category: "PRODUTO",
    question: "Tem videoaula?",
    answer: "Não. A proposta do APROVA é estudo direto e objetivo dentro da plataforma, sem videoaulas.",
  },
  {
    category: "PRODUTO",
    question: "Preciso baixar apostilas ou arquivos?",
    answer: "Não. O conteúdo é acessado diretamente pela plataforma. A experiência regular de estudo não depende de downloads.",
  },
  {
    category: "PRODUTO",
    question: "O conteúdo segue o edital?",
    answer: "Sim. A trilha é organizada a partir do conteúdo previsto no edital do cargo, com aulas e questões relacionadas aos assuntos cobrados na seleção.",
  },
  {
    category: "PRODUTO",
    question: "As questões são relacionadas ao que costuma cair em prova?",
    answer: "Sim. O APROVA prioriza questões e exercícios relacionados aos temas recorrentes e aos tópicos previstos no edital, sem prometer que uma questão específica será cobrada na prova.",
  },
  {
    category: "PRODUTO",
    question: "O APROVA garante que eu vou passar?",
    answer: "Não. O APROVA é uma ferramenta de preparação e organização dos estudos. Aprovação, classificação ou nomeação não podem ser garantidas.",
  },
  {
    category: "ACESSO",
    question: "Como eu estudo?",
    answer: "O estudo é feito diretamente na plataforma APROVA, em ambiente digital, com organização por curso, disciplinas, aulas, questões e acompanhamento de progresso.",
  },
  {
    category: "ACESSO",
    question: "Posso acessar pelo celular?",
    answer: "Sim. O APROVA foi pensado para uso digital e pode ser acessado pelo navegador em dispositivos compatíveis, inclusive celular.",
  },
  {
    category: "ACESSO",
    question: "Até quando tenho acesso ao preparatório?",
    answer: `O acesso ao preparatório fica disponível até 31 de dezembro do ano correspondente ao concurso. Para o Concurso de Trindade/PE 2026, o acesso vai até ${commercialConfig.access.trindade2026}.`,
  },
  {
    category: "ENTREGA",
    question: "Meu cargo está disponível imediatamente?",
    answer: "Se o cargo aparecer como disponível no catálogo APROVA, o preparatório está a pronta entrega. O parceiro deve conferir o catálogo antes de prometer acesso imediato.",
  },
  {
    category: "ENTREGA",
    question: "E se meu cargo ainda não estiver disponível?",
    answer: "O preparatório pode ser solicitado sob encomenda. Nessa situação, a disponibilização ocorre em até 48 horas, e esse prazo começa a contar a partir do momento em que o comprovante de pagamento é enviado.",
  },
  {
    category: "ENTREGA",
    question: "Quando começa a contar o prazo de até 48 horas?",
    answer: "O prazo começa a contar a partir do envio do comprovante de pagamento. Portanto, para pedidos sob encomenda, o cliente deve enviar o comprovante para que a contagem das até 48 horas seja iniciada.",
  },
  {
    category: "ENTREGA",
    question: "Onde vejo informações oficiais do concurso?",
    answer: "O parceiro pode encaminhar a página oficial do concurso e o edital. Em caso de retificação ou divergência, sempre prevalecem as informações oficiais da banca e do órgão responsável.",
  },
];

export function PartnerBuyerFAQ() {
  const [category, setCategory] = useState<FAQCategory>("VALORES");
  const [openQuestion, setOpenQuestion] = useState<string | null>(faqItems[0].question);
  const [copied, setCopied] = useState<string | null>(null);

  const visibleItems = useMemo(() => faqItems.filter((item) => item.category === category), [category]);

  async function copyAnswer(item: FAQItem) {
    const text = `${item.question}\n\n${item.answer}`;
    await navigator.clipboard.writeText(text);
    setCopied(item.question);
    window.setTimeout(() => setCopied((current) => (current === item.question ? null : current)), 1800);
  }

  return (
    <section className="space-y-4">
      <div>
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Apoio à venda</p>
        <h2 className="mt-1 text-xl font-semibold">FAQ do comprador</h2>
        <p className="mt-1 max-w-3xl text-sm opacity-65">
          Respostas rápidas para as dúvidas mais comuns de potenciais clientes. Use este conteúdo como referência durante o atendimento.
        </p>
      </div>

      <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-4">
        <span className="text-xs font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">Preço do preparatório</span>
        <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <span className="block text-xs opacity-55">Valor padrão</span>
            <strong className="text-2xl">{formatBRL(commercialConfig.basePrice)}</strong>
          </div>
          <div>
            <span className="block text-xs opacity-55">Com cupom do parceiro — {commercialConfig.partnerDiscountPercent}% OFF</span>
            <strong className="text-2xl text-blue-700 dark:text-blue-300">{formatBRL(discountedPrice)}</strong>
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Categorias de dúvidas do comprador">
        {categories.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={category === item.key}
            onClick={() => {
              setCategory(item.key);
              const first = faqItems.find((faq) => faq.category === item.key);
              setOpenQuestion(first?.question ?? null);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              category === item.key
                ? "bg-blue-600 text-white"
                : "border border-black/10 hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.04]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visibleItems.map((item) => {
          const open = openQuestion === item.question;
          return (
            <article key={item.question} className="rounded-xl border border-black/10 dark:border-white/20">
              <button
                type="button"
                onClick={() => setOpenQuestion(open ? null : item.question)}
                className="flex w-full items-center justify-between gap-4 p-4 text-left"
              >
                <strong className="text-sm">{item.question}</strong>
                <span className="text-lg opacity-50">{open ? "−" : "+"}</span>
              </button>

              {open && (
                <div className="border-t border-black/10 p-4 pt-3 dark:border-white/15">
                  <p className="text-sm leading-6 opacity-80">{item.answer}</p>
                  <button
                    type="button"
                    onClick={() => void copyAnswer(item)}
                    className="mt-3 rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300"
                  >
                    {copied === item.question ? "Resposta copiada" : "Copiar resposta"}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
