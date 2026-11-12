"""Synthetic-only regression for editorial chapter-start candidates."""
import tempfile
import unittest
import zipfile
from pathlib import Path
from harrison22e_chapter_anchor_audit import audit

class ChapterAnchorAuditTest(unittest.TestCase):
    def make_zip_set(self, root: Path, omit_body: int | None = None):
        number=1
        for package in range(1,5):
            with zipfile.ZipFile(root/f"Harrison_22E_PTBR_parte{package}_de_4.zip","w") as z:
                for part in range(1,21):
                    if (part-1)%4+1 != package:continue
                    index=[]; body=[]
                    for _ in range(26 if part<=5 else 25):
                        word="Capitulo" if number==170 else "Capítulo"
                        index.append(f"- **{word} {number}** — {number} Título sintético exclusivo {number} _(p. {number+100})_")
                        if number!=omit_body:
                            body.extend(["",f"{number} Título sintético exclusivo {number}","",
                                         "Texto de teste sem conteúdo clínico."])
                        number+=1
                    z.writestr(f"Parte_{part:02d}.md",
                        f"# PARTE {part:02d} — ENSAIO\n## Resumo da Parte\n"
                        +"\n".join(index)+"\n---\n"+"\n".join(body)+"\n")
        self.assertEqual(number,506)

    def test_complete_index_is_only_candidates(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.make_zip_set(root)
            report=audit(root)
            self.assertEqual(report["chapters_indexed"],505)
            self.assertEqual(report["source_parts"],20)
            self.assertEqual(report["counts"].get("HIGH_CANDIDATE"),505)
            self.assertTrue(report["source_files_unchanged"])
            self.assertFalse(report["chapter_bodies_split"])
            self.assertTrue(all(not c["body_boundary_verified"] for c in report["candidates"]))
            target=report["candidates"][169]
            self.assertEqual(target["chapter_number"],170)
            self.assertIsNotNone(target["candidate_start_line"])

    def test_unmatched_chapter_never_marked_verified(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp); self.make_zip_set(root,omit_body=170)
            report=audit(root)
            target=report["candidates"][169]
            self.assertEqual(target["tier"],"NOT_LOCATED")
            self.assertIsNone(target["candidate_start_line"])
            self.assertFalse(target["body_boundary_verified"])

if __name__ == "__main__":
    unittest.main()
