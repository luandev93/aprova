import Link from "next/link";

export default function AdminHomePage() {
  return (
    <div className="space-y-2">
      <p>Painel administrativo. Gerencie o conteúdo consumido pelo app do aluno.</p>
      <ul className="list-inside list-disc">
        <li>
          <Link href="/admin/courses" className="underline">
            Cursos
          </Link>{" "}
          (e, dentro de cada um, disciplinas e questões)
        </li>
        <li>
          <Link href="/admin/plans" className="underline">
            Planos
          </Link>
        </li>
      </ul>
    </div>
  );
}
