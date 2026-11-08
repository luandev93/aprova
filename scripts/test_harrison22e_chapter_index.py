"""Regression for source-only Harrison 22E chapter TOC export.

Synthetic ZIP data only; never commits copyrighted text or medical records.
"""
from __future__ import annotations
import tempfile
import unittest
import zipfile
from pathlib import Path

from harrison22e_chapter_index import export


def write_archives(root: Path, *, omit: int | None = None) -> None:
    for package in range(1, 5):
        with zipfile.ZipFile(root / f"Harrison_22E_PTBR_parte{package}_de_4.zip", "w") as z:
            for part in range(1, 21):
                if 1 + (part - 1) % 4 != package:
                    continue
                chapters = range((part - 1) * 25 + 1, part * 25 + 1)
                chapters = list(chapters) + ([500 + part] if part <= 5 else [])
                index = []
                for n in chapters:
                    if n == omit:
                        continue
                    label = "Capitulo" if n == 170 else "Capítulo"
                    index.append(
                        f"- **{label} {n}** — {n} Título sintético {n} _(p. {n+40})_"
                    )
                source = (
                    f"# PARTE {part:02d} — TESTE SINTÉTICO\n"
                    "## Resumo da Parte\n"
                    + "\n".join(index)
                    + "\n---\nTexto sintético, não conteúdo médico.\n"
                )
                z.writestr(f"Parte_{part:02d}.md", source)


class SourceIndexTest(unittest.TestCase):
    def test_chapter_indexes_preserved_and_explicitly_unsegmented(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            write_archives(root)
            result = export(root)
            self.assertEqual(result["part_count"], 20)
            self.assertEqual(result["chapter_count"], 505)
            self.assertEqual([c["chapter_number"] for c in result["chapters"]], list(range(1, 506)))
            self.assertFalse(result["editorial_review_complete"])
            self.assertFalse(result["publishing_approved"])
            self.assertFalse(result["text_body_segmentation_verified"])
            chapter170 = result["chapters"][169]
            self.assertEqual(chapter170["chapter_number"], 170)
            self.assertFalse(chapter170["chapter_segmentation_verified"])
            self.assertIsNone(chapter170["chapter_body_start_line"])
            self.assertIsNone(chapter170["chapter_body_end_line"])
            self.assertTrue(all(len(c["source_markdown_sha256"]) == 64 for c in result["chapters"]))

    def test_missing_chapter_is_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            write_archives(root, omit=170)
            with self.assertRaisesRegex(ValueError, "continuous"):
                export(root)


if __name__ == "__main__":
    unittest.main()
