"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ChevronLeftIcon, ChevronRightIcon, TimerIcon, TrashIcon, UserIcon } from "@/components/icons";
import {
  listAdminStudents,
  setAccessUserStatus,
  setAdminStudentPaymentStatus,
  type AdminStudentList,
  type AdminStudentSummary,
  type PaymentStatus,
} from "@/lib/admin-api";
import { toUserMessage } from "@/lib/errors";

const PAGE_SIZE = 20;

const PAYMENT_OPTIONS: { value: PaymentStatus; label: string }[] = [
  { value: "paid", label: "Efetuado" },
  { value: "pending", label: "Pendente" },
  { value: "partial", label: "Parcial" },
  { value: "test", label: "Teste" },
];

function formatDuration(seconds: number) {
  if (seconds < 60) return seconds > 0 ? "< 1 min" : "0 min";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}min` : `${minutes} min`;
}

function formatActivity(value: string | null) {
  if (!value) return "Sem atividade";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(value));
}

export default function AdminStudentsPage() {
  const [data, setData] = useState<AdminStudentList | null>(null);
  const [query, setQuery] = useState("");
  const [committedQuery, setCommittedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentSaving, setPaymentSaving] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [removeTarget, setRemoveTarget] = useState<AdminStudentSummary | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await listAdminStudents({ query: committedQuery, page, pageSize: PAGE_SIZE }));
    } catch (caught) {
      setError(toUserMessage(caught));
    } finally {
      setLoading(false);
    }
  }, [committedQuery, page]);

  useEffect(() => {
    let active = true;
    const fetchStudents = (surfaceError: boolean) =>
      listAdminStudents({ query: committedQuery, page, pageSize: PAGE_SIZE })
        .then((result) => {
          if (active) {
            setData(result);
            setError("");
          }
        })
        .catch((caught) => {
          if (active && surfaceError) setError(toUserMessage(caught));
        })
        .finally(() => {
          if (active && surfaceError) setLoading(false);
        });

    void fetchStudents(true);
    const presenceRefresh = window.setInterval(() => {
      void fetchStudents(false);
    }, 30_000);

    return () => {
      active = false;
      window.clearInterval(presenceRefresh);
    };
  }, [committedQuery, page]);

  async function updatePaymentStatus(userId: string, paymentStatus: PaymentStatus) {
    const previous = data?.students.find((student) => student.id === userId)?.payment_status;
    if (!previous || previous === paymentStatus) return;
    setPaymentSaving(userId);
    setPaymentError("");
    setData((current) => current ? {
      ...current,
      students: current.students.map((student) =>
        student.id === userId ? { ...student, payment_status: paymentStatus } : student
      ),
    } : current);
    try {
      await setAdminStudentPaymentStatus(userId, paymentStatus);
    } catch (caught) {
      setData((current) => current ? {
        ...current,
        students: current.students.map((student) =>
          student.id === userId ? { ...student, payment_status: previous } : student
        ),
      } : current);
      setPaymentError(toUserMessage(caught));
    } finally {
      setPaymentSaving("");
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;
    setRemoveBusy(true);
    setRemoveError("");
    try {
      await setAccessUserStatus(removeTarget.id, false);
      setData((current) => current ? {
        ...current,
        students: current.students.filter((student) => student.id !== removeTarget.id),
        total: Math.max(0, current.total - 1),
      } : current);
      setRemoveTarget(null);
    } catch (caught) {
      setRemoveError(toUserMessage(caught));
    } finally {
      setRemoveBusy(false);
    }
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    setPage(1);
    setCommittedQuery(query.trim());
  }

  function clearSearch() {
    setQuery("");
    setCommittedQuery("");
    setPage(1);
  }

  const pageCount = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE));

  return (
    <div className="admin-students-page">
      <Link href="/admin" className="admin-back-link">← Admin</Link>

      <header className="admin-students-header">
        <div>
          <p className="eyebrow" style={{ color: "var(--primary)" }}>Acompanhamento</p>
          <h1>Alunos</h1>
          <p>Tempo ativo de estudo e evolução dos usuários cadastrados.</p>
        </div>
        <div className="admin-student-total" aria-live="polite">
          <UserIcon size={18} />
          <strong>{data?.total ?? 0}</strong>
          <span>aluno(s)</span>
        </div>
      </header>

      <form className="admin-student-search" onSubmit={submitSearch} noValidate role="search">
        <label htmlFor="student-search" className="sr-only">Buscar aluno</label>
        <input
          id="student-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome ou e-mail"
        />
        {query && <button type="button" className="admin-search-clear" onClick={clearSearch} aria-label="Limpar busca">×</button>}
        <button type="submit" className="btn-primary">Buscar</button>
      </form>

      {paymentError && <div className="notice admin-payment-error" role="alert">{paymentError}</div>}
      {removeError && <div className="notice admin-payment-error" role="alert">{removeError}</div>}

      {error ? (
        <section className="admin-state panel" role="alert">
          <strong>Não foi possível carregar os alunos.</strong>
          <span>{error}</span>
          <button type="button" className="btn-secondary" onClick={() => void load()}>Tentar novamente</button>
        </section>
      ) : loading ? (
        <section className="admin-state panel" aria-live="polite"><span>Carregando acompanhamento...</span></section>
      ) : data?.students.length === 0 ? (
        <section className="admin-state panel">
          <strong>{committedQuery ? "Nenhum aluno encontrado" : "Nenhum aluno cadastrado"}</strong>
          <span>{committedQuery ? "Revise o nome ou e-mail pesquisado." : "Os alunos aparecerão aqui assim que forem cadastrados."}</span>
        </section>
      ) : (
        <>
          <div className="admin-student-table-wrap panel">
            <table className="admin-student-table">
              <thead>
                <tr>
                  <th>Aluno</th>
                  <th>Pagamento</th>
                  <th>Módulos</th>
                  <th>Hoje</th>
                  <th>7 dias</th>
                  <th>Total</th>
                  <th>Última atividade</th>
                  <th><span className="sr-only">Abrir detalhes</span></th>
                  <th><span className="sr-only">Remover</span></th>
                </tr>
              </thead>
              <tbody>
                {data?.students.map((student) => (
                  <tr key={student.id}>
                    <td data-label="Aluno">
                      <div className="admin-student-name-line">
                        <span
                          className={`admin-presence-dot ${student.is_online ? "is-online" : "is-offline"}`}
                          role="img"
                          aria-label={student.is_online ? "Online" : "Offline"}
                          title={student.is_online ? "Online" : "Offline"}
                        />
                        <strong>{student.display_name || "Nome não informado"}</strong>
                      </div>
                      <span className="admin-student-email">{student.email}</span>
                    </td>
                    <td data-label="Pagamento">
                      <fieldset className="admin-payment-status" disabled={paymentSaving === student.id} aria-label={`Pagamento de ${student.display_name || student.email}`}>
                        {PAYMENT_OPTIONS.map((option) => (
                          <label key={option.value} className={student.payment_status === option.value ? `is-${option.value}` : ""}>
                            <input
                              type="radio"
                              name={`payment-${student.id}`}
                              value={option.value}
                              checked={student.payment_status === option.value}
                              onChange={() => void updatePaymentStatus(student.id, option.value)}
                            />
                            <span>{option.label}</span>
                          </label>
                        ))}
                      </fieldset>
                    </td>
                    <td data-label="Módulos">{student.module_count}</td>
                    <td data-label="Hoje">{formatDuration(student.study_seconds_today)}</td>
                    <td data-label="7 dias">{formatDuration(student.study_seconds_7_days)}</td>
                    <td data-label="Total"><strong>{formatDuration(student.study_seconds_total)}</strong></td>
                    <td data-label="Última atividade">{formatActivity(student.last_activity_at)}</td>
                    <td>
                      <Link href={`/admin/students/${student.id}`} className="admin-student-open" aria-label={`Ver detalhes de ${student.display_name || student.email}`}>
                        Ver detalhes <ChevronRightIcon size={15} />
                      </Link>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="admin-student-remove"
                        onClick={() => setRemoveTarget(student)}
                        aria-label={`Remover ${student.display_name || student.email} da lista`}
                        title="Desativar e remover da lista"
                      >
                        <TrashIcon size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <nav className="admin-pagination" aria-label="Paginação dos alunos">
            <span>Página {page} de {pageCount}</span>
            <div>
              <button type="button" className="btn-secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                <ChevronLeftIcon size={15} /> Anterior
              </button>
              <button type="button" className="btn-secondary" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>
                Próxima <ChevronRightIcon size={15} />
              </button>
            </div>
          </nav>
        </>
      )}

      <p className="admin-tracking-note"><TimerIcon size={14} /> O tempo conta somente com a página visível e interação recente do aluno.</p>

      <ConfirmDialog
        open={removeTarget !== null}
        title="Remover da lista de acompanhamento?"
        description={`${removeTarget?.display_name || removeTarget?.email || ""} será desativado e deixará de aparecer aqui. Cadastro, pagamento e histórico serão preservados; reative em Controle de acesso quando quiser.`}
        confirmLabel={removeBusy ? "Removendo..." : "Remover da lista"}
        intent="warning"
        busy={removeBusy}
        onConfirm={() => void confirmRemove()}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  );
}
