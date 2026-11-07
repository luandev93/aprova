"""Isolated PostgreSQL staging test. Never connect to a real database.

CI supplies disposable PostgreSQL with the Harrison 22E seed migration,
explicit allowlists and a synthetic ZIP. No patient/user data is introduced.
"""
from __future__ import annotations
import io
import os
import tempfile
import unittest
import zipfile
from pathlib import Path

from harrison22e_import_staging import assert_staging, import_parts
from harrison22e_prepare import scan_archive


class StagingImportIntegration(unittest.TestCase):
    def test_idempotence_conflict_and_existing_data_invariant(self):
        dsn = os.environ.get("DATABASE_URL", "")
        if os.environ.get("APROVA_HARRISON22E_TEST_DB") != "ephemeral-ci":
            self.skipTest("requires explicit disposable CI database")
        assert_staging(dsn, "staging")
        import psycopg

        md = ("# PARTE 01 — PARTE 1 MATERIAL SINTÉTICO DE TESTE\n\n"
              "## Resumo da Parte\n- **Capítulo 1** — 1 Teste _(p. 1)_\n\n"
              "Texto artificial de teste, sem conteúdo médico real.\n"
              "![FIGURA](imagens_parte_01/fig_1-1_p1.png)\n")
        with tempfile.TemporaryDirectory() as td:
            archive = Path(td) / "synthetic.zip"
            with zipfile.ZipFile(archive, "w") as z:
                z.writestr("Parte_01.md", md)
                z.writestr("imagens_parte_01/fig_1-1_p1.png", b"\x89PNG\r\n\x1a\n")
            report = scan_archive(archive, extract_to=None)
            self.assertEqual(report["issues"], [])

            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT count(*) FROM users")
                    users_before = cur.fetchone()[0]
                    cur.execute("SELECT count(*) FROM user_lesson_progress")
                    progress_before = cur.fetchone()[0]
                    cur.execute("SELECT count(*) FROM user_question_attempts")
                    answers_before = cur.fetchone()[0]
                    cur.execute("SELECT count(*) FROM questions")
                    questions_before = cur.fetchone()[0]

            with zipfile.ZipFile(archive) as z:
                first = import_parts(dsn, report["parts"], z)
                second = import_parts(dsn, report["parts"], z)
            self.assertEqual(first["inserted_parts"], [1])
            self.assertEqual(second["unchanged_parts"], [1])

            with zipfile.ZipFile(archive) as z:
                contents = {"Parte_01.md":md + "\nREVISÃO DIVERGENTE\n",
                            "imagens_parte_01/fig_1-1_p1.png":b"\x89PNG\r\n\x1a\n"}
                conflicting = Path(td) / "conflicting.zip"
                with zipfile.ZipFile(conflicting, "w") as zz:
                    for name, payload in contents.items():
                        zz.writestr(name, payload)
            conflict_report = scan_archive(conflicting, extract_to=None)
            with zipfile.ZipFile(conflicting) as z, self.assertRaisesRegex(ValueError, "conflito editorial"):
                import_parts(dsn, conflict_report["parts"], z)

            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute("""SELECT count(*), bool_and(NOT c.is_published AND NOT m.is_active)
                                   FROM courses c JOIN modules m ON m.id=c.module_id
                                   WHERE c.slug='harrison-22e-medicina' AND m.slug='harrison-22e'""")
                    count, protected = cur.fetchone()
                    self.assertEqual((count, protected), (1, True))
                    cur.execute("""SELECT count(*) FROM lessons l
                                   JOIN subjects s ON s.id=l.subject_id
                                   JOIN courses c ON c.id=s.course_id
                                   WHERE c.slug='harrison-22e-medicina'""")
                    self.assertEqual(cur.fetchone()[0], 1)
                    for table, before in [
                        ("users", users_before), ("user_lesson_progress", progress_before),
                        ("user_question_attempts", answers_before), ("questions", questions_before)
                    ]:
                        cur.execute("SELECT count(*) FROM " + table)
                        self.assertEqual(cur.fetchone()[0], before, table)


if __name__ == "__main__":
    unittest.main()
