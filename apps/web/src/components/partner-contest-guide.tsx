"use client";

import { useEffect, useMemo, useState } from "react";

import { apiFetch } from "@/lib/api";
import {
  TRINDADE_2026_OFFICIAL_PAGE,
  trindade2026Facts,
  trindade2026Roles,
  type ContestRole,
} from "@/data/trindade-2026-edital";

type PartnerCoupon = {
  code: string | null;
  discount_percent: number;
  created_at: string | null;
};

type Props = {
  availableCatalogNames?: string[];
};

const digitalStudyDescription =
  "Trilha de estudos 100% digital, baseada no edital, com aulas pragmáticas e questões relacionadas aos temas mais recorrentes em provas.";

const digitalAccessDescription =
  "Todo o conteúdo é acessado diretamente pela plataforma, sem videoaulas e sem necessidade de downloads.";

const contestAccessDeadline = "Acesso ao preparatório até 31/12/2026.";

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function salaryNumber(value: string) {
  const match = value.match(/R\$\s*([\d.]+,\d{2})/);
  if (!match) return 0;
  return Number(match[1].replace(/\./g, "").replace(",", "."));
}

function matchesLevel(role: ContestRole, level: string) {
  if (level === "TODOS") return true;
  if (level === "SUPERIOR") return role.group.startsWith("Superior");
  if (level === "MAGISTERIO") return role.group === "Magistério";
  if (level === "MEDIO") return role.group === "Médio e Técnico" || role.group === "Agente Comunitário de Saúde";
  return true;
}

function isAvailable(roleName: string, catalogNames: string[]) {
  const role = normalize(roleName);
  return catalogNames.some((item) => {
    const catalog = normalize(item);
    return catalog === role || catalog.includes(role) || role.includes(catalog);
  });
}

function buildShareText(role: ContestRole, coupon: PartnerCoupon | null, ready: boolean) {
  const lines = [
    `CONCURSO TRINDADE/PE — ${role.name}`,
    `💰 Remuneração: ${role.salary}`,
    `📌 Vagas: ${role.vacancies} no total (${role.ac} AC + ${role.pcd} PCD)`,
    `⏱️ Jornada: ${role.workload}`,
    `🎓 Requisito: ${role.requirements}`,
    `📝 Prova: ${role.exam}`,
    `💳 Taxa de inscrição: ${role.fee}`,
    `📚 ${digitalStudyDescription}`,
    `📱 ${digitalAccessDescription}`,
    `📅 ${contestAccessDeadline}`,
  ];

  if (ready) {
    lines.push("✅ Preparatório APROVA disponível a pronta entrega.");
  } else {
    lines.push("🕒 Preparatório APROVA sob encomenda: disponibilização em até 48h, contadas a partir do envio do comprovante de pagamento.");
  }

  if (coupon?.code) {
    lines.push(`🎁 Use o cupom ${coupon.code} e ganhe ${coupon.discount_percent}% de desconto.`);
  } else {
    lines.push("🎁 Parceiros APROVA possuem cupom pessoal de 10% de desconto.");
  }

  lines.push(`🔗 Edital, inscrição e comunicados oficiais: ${TRINDADE_2026_OFFICIAL_PAGE}`);
  lines.push("Informações resumidas com base no Edital nº 001/2026. Confira o edital antes da inscrição.");

  return lines.join("\n");
}

export function PartnerContestGuide({ availableCatalogNames = [] }: Props) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("TODOS");
  const [salary, setSalary] = useState("TODOS");
  const [vacancies, setVacancies] = useState("TODOS");
  const [openRole, setOpenRole] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<PartnerCoupon | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch("/api/partner/coupon")
      .then(async (response) => (response.ok ? ((await response.json()) as PartnerCoupon) : null))
      .then((data) => {
        if (active && data) setCoupon(data);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const filteredRoles = useMemo(() => {
    const term = normalize(query);
    return trindade2026Roles.filter((role) => {
      const searchable = normalize(`${role.name} ${role.group} ${role.requirements}`);
      if (term && !searchable.includes(term)) return false;
      if (!matchesLevel(role, level)) return false;

      const pay = salaryNumber(role.salary);
      if (salary === "3000" && pay < 3000) return false;
      if (salary === "3800" && pay < 3800) return false;

      if (vacancies === "5" && role.vacancies < 5) return false;
      if (vacancies === "10" && role.vacancies < 10) return false;
      if (vacancies === "20" && role.vacancies < 20) return false;
      return true;
    });
  }, [level, query, salary, vacancies]);

  async function copyMaterial(role: ContestRole, ready: boolean) {
    const text = buildShareText(role, coupon, ready);
    await navigator.clipboard.writeText(text);
    setCopied(role.name);
    window.setTimeout(() => setCopied((current) => (current === role.name ? null : current)), 1800);
  }

  function openWhatsApp(role: ContestRole, ready: boolean) {
    const text = buildShareText(role, coupon, ready);
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  async function quickShare(role: ContestRole, ready: boolean) {
    const text = buildShareText(role, coupon, ready);
    if (navigator.share) {
      try {
        await navigator.share({ title: `${role.name} — Concurso Trindade/PE`, text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(role.name);
    window.setTimeout(() => setCopied((current) => (current === role.name ? null : current)), 1800);
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Material comercial e tira-dúvidas</p>
          <h2 className="mt-1 text-xl font-semibold">Guia de cargos — Concurso de Trindade/PE</h2>
          <p className="mt-1 max-w-3xl text-sm opacity-65">
            Lista alfabética baseada no Edital nº 001/2026, preparada para ajudar o parceiro a orientar quem ainda não decidiu qual cargo escolher.
          </p>
        </div>
        <a href={TRINDADE_2026_OFFICIAL_PAGE} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center justify-center rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-500/5 dark:text-blue-300">
          Edital e página oficial ↗
        </a>
      </div>

      <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-4">
        <strong className="text-sm text-blue-800 dark:text-blue-200">Como apresentar o APROVA</strong>
        <p className="mt-1 text-sm leading-6 opacity-80">{digitalStudyDescription} {digitalAccessDescription} <strong>{contestAccessDeadline}</strong></p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20"><span className="text-xs opacity-55">Vagas</span><strong className="mt-1 block text-xl">{trindade2026Facts.vacancies}</strong></div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20"><span className="text-xs opacity-55">Cargos</span><strong className="mt-1 block text-xl">{trindade2026Facts.roles}</strong></div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20"><span className="text-xs opacity-55">Banca</span><strong className="mt-1 block text-sm">{trindade2026Facts.organizer}</strong></div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20"><span className="text-xs opacity-55">Inscrições</span><strong className="mt-1 block text-sm">{trindade2026Facts.registration}</strong></div>
        <div className="rounded-xl border border-black/10 p-4 dark:border-white/20"><span className="text-xs opacity-55">Provas</span><strong className="mt-1 block text-sm">{trindade2026Facts.objectiveExamDates}</strong></div>
      </div>

      <div className="rounded-xl border border-blue-500/25 bg-blue-500/[0.04] p-4 text-sm leading-6">
        <strong>{trindade2026Facts.questions}.</strong> O edital prevê eliminação abaixo de <strong>50 pontos</strong> ou com nota zero em qualquer disciplina. O acesso ao preparatório vai até <strong>31/12/2026</strong>. Para cargos ainda sem preparatório disponível, informe o prazo de <strong>até 48h, contadas a partir do envio do comprovante de pagamento</strong>.
        {coupon?.code && <span> Material compartilhado por esta tela já inclui automaticamente o cupom <strong>{coupon.code}</strong> de 10%.</span>}
      </div>

      <div className="grid gap-3 rounded-xl border border-black/10 p-4 dark:border-white/20 md:grid-cols-2 xl:grid-cols-4">
        <label className="md:col-span-2 xl:col-span-1"><span className="mb-1 block text-xs font-medium opacity-60">Buscar cargo ou requisito</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: enfermagem, Pedagogia, CNH..." className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-white/20" /></label>
        <label><span className="mb-1 block text-xs font-medium opacity-60">Escolaridade / grupo</span><select value={level} onChange={(event) => setLevel(event.target.value)} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"><option value="TODOS">Todos</option><option value="MEDIO">Médio e técnico</option><option value="SUPERIOR">Nível superior</option><option value="MAGISTERIO">Magistério</option></select></label>
        <label><span className="mb-1 block text-xs font-medium opacity-60">Remuneração inicial</span><select value={salary} onChange={(event) => setSalary(event.target.value)} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"><option value="TODOS">Qualquer remuneração</option><option value="3000">R$ 3.000 ou mais</option><option value="3800">R$ 3.800 ou mais</option></select></label>
        <label><span className="mb-1 block text-xs font-medium opacity-60">Quantidade de vagas</span><select value={vacancies} onChange={(event) => setVacancies(event.target.value)} className="w-full rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm dark:border-white/20"><option value="TODOS">Qualquer quantidade</option><option value="5">5 ou mais</option><option value="10">10 ou mais</option><option value="20">20 ou mais</option></select></label>
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="opacity-60">{filteredRoles.length} cargo(s) encontrado(s) • ordem alfabética</span>
        {(query || level !== "TODOS" || salary !== "TODOS" || vacancies !== "TODOS") && <button type="button" onClick={() => { setQuery(""); setLevel("TODOS"); setSalary("TODOS"); setVacancies("TODOS"); }} className="font-medium text-blue-700 dark:text-blue-300">Limpar filtros</button>}
      </div>

      <div className="space-y-3">
        {filteredRoles.map((role, index) => {
          const ready = isAvailable(role.name, availableCatalogNames);
          const expanded = openRole === role.name;
          return (
            <article key={role.name} className="rounded-xl border border-black/10 p-4 dark:border-white/20">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.05] text-xs font-semibold dark:bg-white/[0.08]">{index + 1}</span>
                    <span className="rounded-full bg-blue-500/10 px-2 py-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">{role.group}</span>
                    <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${ready ? "bg-green-500/10 text-green-700 dark:text-green-300" : "bg-amber-500/10 text-amber-700 dark:text-amber-300"}`}>{ready ? "APROVA • pronta entrega" : "APROVA • sob encomenda 48h"}</span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold leading-6">{role.name}</h3>
                  <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div><span className="block text-[11px] uppercase tracking-wide opacity-45">Salário</span><strong>{role.salary}</strong></div>
                    <div><span className="block text-[11px] uppercase tracking-wide opacity-45">Vagas</span><strong>{role.vacancies}</strong> <span className="text-xs opacity-55">({role.ac} AC + {role.pcd} PCD)</span></div>
                    <div><span className="block text-[11px] uppercase tracking-wide opacity-45">Jornada</span><strong>{role.workload}</strong></div>
                    <div><span className="block text-[11px] uppercase tracking-wide opacity-45">Inscrição</span><strong>{role.fee}</strong></div>
                  </div>
                </div>

                <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap xl:max-w-sm xl:justify-end">
                  <button type="button" onClick={() => setOpenRole(expanded ? null : role.name)} className="rounded-lg border border-black/15 px-3 py-2 text-xs font-semibold dark:border-white/20">{expanded ? "Fechar detalhes" : "Ver detalhes"}</button>
                  <button type="button" onClick={() => void copyMaterial(role, ready)} className="rounded-lg border border-blue-600 px-3 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300">{copied === role.name ? "Copiado" : "Copiar"}</button>
                  <button type="button" onClick={() => openWhatsApp(role, ready)} className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white">WhatsApp</button>
                  <button type="button" onClick={() => void quickShare(role, ready)} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">Compartilhar</button>
                </div>
              </div>

              {expanded && (
                <div className="mt-4 grid gap-4 border-t border-black/10 pt-4 text-sm dark:border-white/15 lg:grid-cols-2">
                  <div><strong className="block">Requisitos para posse</strong><p className="mt-1 leading-6 opacity-75">{role.requirements}</p><p className="mt-2 text-xs opacity-50">Requisitos: página {role.requirementsPage} do edital. Quadro de vagas: página {role.vacancyPage}.</p></div>
                  <div><strong className="block">Prova e etapas</strong><p className="mt-1 opacity-75">{role.exam}</p><div className="mt-2 flex flex-wrap gap-1.5">{role.specialStages.map((stage) => <span key={stage} className="rounded-full bg-black/[0.04] px-2 py-1 text-xs dark:bg-white/[0.06]">{stage}</span>)}</div></div>
                  {!!role.notes.length && <div className="lg:col-span-2 rounded-lg bg-amber-500/[0.07] p-3"><strong className="text-xs uppercase tracking-wide text-amber-800 dark:text-amber-300">Atenção</strong>{role.notes.map((note) => <p key={note} className="mt-1 text-sm opacity-80">{note}</p>)}</div>}
                  {!!role.areas?.length && <div className="lg:col-span-2"><strong className="block">Distribuição das vagas de ACS por UBS</strong><div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">{role.areas.map((area) => <div key={area.name} className="rounded-lg border border-black/10 p-3 dark:border-white/15"><strong className="block text-xs">{area.name}</strong><span className="mt-1 block text-xs opacity-60">{area.vacancies} vagas • {area.ac} AC • {area.pcd} PCD</span></div>)}</div></div>}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {filteredRoles.length === 0 && <div className="rounded-xl border border-dashed border-black/15 p-6 text-center text-sm opacity-60 dark:border-white/20">Nenhum cargo corresponde aos filtros selecionados.</div>}

      <p className="text-xs leading-5 opacity-50">Base: Edital nº 001/2026 do Município de Trindade/PE. Valores, vagas, requisitos e cronograma devem ser conferidos novamente na página oficial em caso de retificação do concurso.</p>
    </section>
  );
}