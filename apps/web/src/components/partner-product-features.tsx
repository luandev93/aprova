"use client";

import { useState } from "react";

import {
  commercialConfig,
  discountedPrice,
  formatBRL,
  pixPaymentInstructions,
} from "@/data/commercial-config";

type FeatureGroup = {
  title: string;
  description: string;
  items: string[];
};

const featureGroups: FeatureGroup[] = [
  {
    title: "Conteúdo e organização do estudo",
    description: "O aluno recebe uma trilha estruturada para o cargo escolhido, com foco no edital e continuidade de estudo.",
    items: [
      "Trilha de estudos 100% digital, baseada no edital do cargo.",
      "Conteúdo organizado por módulo, curso, disciplina, tópico e aula.",
      "Aulas pragmáticas em texto, com foco em leitura objetiva e revisão rápida.",
      "Questões relacionadas ao assunto estudado logo após as aulas.",
      "Mapeamento de tópicos do conteúdo com o edital oficial quando essa referência estiver disponível no curso.",
      "Estudo por curso completo ou diretamente por uma matéria específica.",
      "Possibilidade de marcar aulas como concluídas e ocultar aulas já finalizadas.",
      "Possibilidade de ocultar questões já respondidas para focar no que ainda falta.",
    ],
  },
  {
    title: "Questões, correção e revisão",
    description: "A resolução de questões faz parte da trilha e gera feedback imediato para o aluno.",
    items: [
      "Correção imediata após a confirmação da resposta.",
      "Explicação da resposta diretamente na plataforma.",
      "Identificação visual quando a questão cadastrada possui origem oficial e já caiu em prova.",
      "Separação entre questão correta, errada, pulada e não respondida: pular não é tratado como erro.",
      "Possibilidade de voltar às questões e rever a rodada.",
      "Reset das respostas de uma aula para que o aluno possa refazer aquele conjunto de questões.",
      "Resumo da rodada com corretas, erradas, puladas e não respondidas.",
      "Indicação de desempenho e orientação de revisão após a rodada de questões.",
    ],
  },
  {
    title: "Progresso e planejamento",
    description: "O sistema acompanha automaticamente o avanço para mostrar o que já foi feito e o que ainda falta.",
    items: [
      "Barra de progresso do módulo e acompanhamento por disciplina.",
      "Quantidade de aulas concluídas e aulas ainda pendentes.",
      "Quantidade de questões respondidas e acertos acumulados.",
      "Percentual de aproveitamento nas questões respondidas.",
      "Comparação de acertos e erros por matéria para identificar pontos fracos.",
      "Contagem regressiva até a prova quando a data estiver cadastrada.",
      "Meta diária de aulas e de questões para orientar o ritmo de preparação.",
      "Progresso mantido separadamente quando o aluno possui mais de um módulo ou curso liberado.",
    ],
  },
  {
    title: "Simulados personalizados",
    description: "O aluno pode transformar o banco de questões em treinos configurados conforme sua necessidade.",
    items: [
      "Simulado completo, por matéria ou no modo Revisão de erros.",
      "Seleção de dificuldade: fácil, média, difícil ou todas.",
      "Escolha de 10, 20, 30, 50 ou 80 questões.",
      "Tempo configurável de 30, 60, 90 ou 120 minutos, além da opção sem limite.",
      "Prioridade para questões ainda não vistas quando a repetição estiver desativada.",
      "Opção para repetir questões já respondidas quando o aluno desejar.",
      "Histórico de simulados anteriores com resultado e percentual de acertos.",
      "Continuação de simulados ainda não finalizados.",
    ],
  },
  {
    title: "Acesso, formato e oferta comercial",
    description: "A experiência foi pensada para manter todo o estudo em um único ambiente digital.",
    items: [
      "Acesso pela plataforma no navegador, inclusive pelo celular e computador compatíveis.",
      "Suporte à instalação como aplicação web/PWA em dispositivos compatíveis.",
      "Sem videoaulas e sem necessidade de baixar apostilas ou arquivos para a experiência regular de estudo.",
      "Aulas, questões, correções, progresso e simulados reunidos no mesmo ambiente.",
      "Conta individual: somente os módulos e cursos liberados para aquele usuário ficam disponíveis.",
      "Possibilidade de ter mais de um preparatório liberado na mesma conta.",
      `Acesso ao preparatório: ${commercialConfig.access.rule.toLowerCase()}.`,
      `Valor padrão do preparatório: ${formatBRL(commercialConfig.basePrice)}.`,
      `Cupom pessoal do parceiro: ${commercialConfig.partnerDiscountPercent}% de desconto quando autorizado, reduzindo o valor para ${formatBRL(discountedPrice)}.`,
      "Pagamento atual via PIX diretamente para o APROVA, com envio do comprovante após a transferência.",
      "Preparatórios já publicados ficam disponíveis a pronta entrega.",
      "Cargo ainda não disponível pode ser oferecido sob encomenda, com prazo de até 48 horas contado a partir do envio do comprovante de pagamento.",
      "O APROVA é uma ferramenta de preparação e não promete aprovação, classificação ou nomeação.",
    ],
  },
];

const commercialPresentation = [
  "APROVA — preparação digital organizada para o seu concurso.",
  "",
  "Não é apenas uma apostila digital. O APROVA transforma o edital em uma trilha de estudos com aulas pragmáticas, questões relacionadas ao conteúdo, correção comentada, acompanhamento de progresso, metas diárias, revisão de erros e simulados personalizados.",
  "",
  "Tudo é acessado diretamente pela plataforma, pelo celular ou computador, sem videoaulas e sem necessidade de downloads.",
  "",
  "Principais recursos:",
  ...featureGroups.flatMap((group) => [group.title + ":", ...group.items.map((item) => `• ${item}`), ""]),
  `Valor padrão: ${formatBRL(commercialConfig.basePrice)}.`,
  `Com cupom do parceiro de ${commercialConfig.partnerDiscountPercent}%, quando aplicável: ${formatBRL(discountedPrice)}.`,
  `Prazo de acesso: ${commercialConfig.access.rule.toLowerCase()}.`,
  "Cursos sob encomenda: até 48 horas contadas a partir do envio do comprovante de pagamento.",
  "",
  pixPaymentInstructions,
].join("\n");

export function PartnerProductFeatures() {
  const [openGroup, setOpenGroup] = useState(featureGroups[0].title);
  const [copyLabel, setCopyLabel] = useState("Copiar apresentação completa");

  async function copyAll() {
    await navigator.clipboard.writeText(commercialPresentation);
    setCopyLabel("Apresentação copiada");
    window.setTimeout(() => setCopyLabel("Copiar apresentação completa"), 1800);
  }

  async function shareAll() {
    if (navigator.share) {
      try {
        await navigator.share({ title: "APROVA — apresentação completa", text: commercialPresentation });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await copyAll();
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Material de divulgação</p>
          <h2 className="mt-1 text-xl font-semibold">O que o cliente recebe no APROVA</h2>
          <p className="mt-1 max-w-3xl text-sm opacity-65">
            Apresentação detalhada das funcionalidades já disponíveis para aumentar a percepção de valor durante a venda.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void copyAll()} className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300">
            {copyLabel}
          </button>
          <button type="button" onClick={() => void shareAll()} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Compartilhar
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-5">
        <strong className="block text-base text-blue-800 dark:text-blue-200">Não é apenas uma apostila digital.</strong>
        <p className="mt-2 text-sm leading-6 opacity-80">
          O APROVA transforma o edital em uma trilha de estudos com aulas pragmáticas, questões relacionadas ao conteúdo, correção comentada, acompanhamento de progresso, metas diárias, revisão de erros e simulados personalizados — tudo em uma plataforma 100% digital, sem videoaulas e sem necessidade de downloads.
        </p>
      </div>

      <div className="space-y-2">
        {featureGroups.map((group) => {
          const open = openGroup === group.title;
          return (
            <article key={group.title} className="rounded-xl border border-black/10 dark:border-white/20">
              <button
                type="button"
                onClick={() => setOpenGroup(open ? "" : group.title)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left"
              >
                <div>
                  <strong className="text-sm">{group.title}</strong>
                  <p className="mt-1 text-xs leading-5 opacity-55">{group.description}</p>
                </div>
                <span className="text-lg opacity-50">{open ? "−" : "+"}</span>
              </button>
              {open && (
                <div className="border-t border-black/10 p-4 dark:border-white/15">
                  <ul className="space-y-2 text-sm leading-6">
                    {group.items.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                        <span className="opacity-80">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <span className="text-xs opacity-55">Valor padrão</span>
          <strong className="mt-1 block text-xl">{formatBRL(commercialConfig.basePrice)}</strong>
        </div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <span className="text-xs opacity-55">Com cupom de {commercialConfig.partnerDiscountPercent}%</span>
          <strong className="mt-1 block text-xl text-blue-700 dark:text-blue-300">{formatBRL(discountedPrice)}</strong>
        </div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <span className="text-xs opacity-55">Prazo de acesso</span>
          <strong className="mt-1 block text-sm">{commercialConfig.access.rule}</strong>
        </div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20">
          <span className="text-xs opacity-55">Sob encomenda</span>
          <strong className="mt-1 block text-sm">Até 48h após o envio do comprovante</strong>
        </div>
      </div>
    </section>
  );
}
