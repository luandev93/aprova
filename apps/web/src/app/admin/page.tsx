import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">Painel administrativo</h2>
        <p className="mt-1 text-sm opacity-70">
          Controle de cursos, acessos e acompanhamento dos alunos.
        </p>
      </div>

      <div className="grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/students"
          className="rounded border border-black/10 p-5 transition hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.03]"
        >
          <h3 className="font-semibold">Acompanhamento de alunos</h3>
          <p className="mt-1 text-sm opacity-70">
            Veja tempo de estudo, atividade, progresso, desempenho e situação de pagamento.
          </p>
        </Link>

        <Link
          href="/admin/access"
          className="rounded border border-black/10 p-5 transition hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.03]"
        >
          <h3 className="font-semibold">Acesso dos alunos</h3>
          <p className="mt-1 text-sm opacity-70">
            Escolha o usuário e marque os módulos que ele pode acessar.
          </p>
        </Link>

        <Link
          href="/admin/courses"
          className="rounded border border-black/10 p-5 transition hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.03]"
        >
          <h3 className="font-semibold">Cursos</h3>
          <p className="mt-1 text-sm opacity-70">
            Gerencie cursos, disciplinas e questões.
          </p>
        </Link>
        <Link
          href="/admin/harrison-22e"
          className="rounded border border-black/10 p-5 transition hover:bg-black/[0.03] dark:border-white/20 dark:hover:bg-white/[0.03]"
        >
          <h3 className="font-semibold">Harrison 22E — revisão</h3>
          <p className="mt-1 text-sm opacity-70">
            Consulte o conteúdo ainda não publicado em homologação.
          </p>
        </Link>
      </div>
    </div>
  );
}
