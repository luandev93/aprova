"""No real textbook content: figure-caption triage with synthetic Markdown."""
import tempfile
import unittest
import zipfile
from pathlib import Path

from harrison22e_figure_editorial_queue import audit_directory, scan_markdown


class EditorialQueueTest(unittest.TestCase):
    def test_identical_unique_adjacent_and_distant_captions(self):
        source = (
            "![FIGURA 1-1](imagens_parte_01/fig_1-1_p44.png)\n\n"
            "**FIGURA 1-1** Original synthetic caption.\n\n"
            "![FIGURA 2-2](imagens_parte_01/fig_2-2_p47.png)\n\n"
            "Prose unrelated to figure two.\n\n"
            "**FIGURA 2-2 Caption inside bold title.** Description.\n\n"
        )
        statuses = [r["status"] for r in scan_markdown(source, 1)]
        self.assertEqual(statuses, ["adjacent_verified", "distant_verified"])

    def test_dotted_heading_qualifies_exact_figure(self):
        source = (
            "![FIGURA 179-1](imagens_parte_05/fig_179-1_p1411.png)\n\n"
            "**FIGURA 179-1. Título sintético.** Descrição sintética.\n\n"
        )
        rows = scan_markdown(source, 5)
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]["status"], "adjacent_verified")

    def test_ambiguity_and_missing_caption_never_get_qualified(self):
        source = (
            "![FIGURA 3-1](imagens_parte_01/fig_3-1_p49.png)\n"
            "**FIGURA 3-1** Duplicate label.\n\n"
            "**FIGURA 3-1** Another duplicate.\n\n"
            "![FIGURA 4-1](imagens_parte_01/fig_4-1_p50.png)\n\n"
        )
        statuses = [r["status"] for r in scan_markdown(source, 1)]
        self.assertEqual(statuses, ["adjacent_duplicated_label", "no_heading"])

    def test_unbounded_adjacent_caption_queued_for_review(self):
        source = (
            "![FIGURA 5-1](imagens_parte_01/fig_5-1_p55.png)\n"
            "**FIGURA 5-1** Synthetic caption begins.\n" +
            ("Continuous text without a paragraph boundary.\n" * 30)
        )
        rows = scan_markdown(source, 1)
        self.assertEqual(rows[0]["status"], "adjacent_unbounded")

    def test_four_zip_report_only_contains_metadata(self):
        with tempfile.TemporaryDirectory() as td:
            root = Path(td)
            for package in range(1, 5):
                with zipfile.ZipFile(
                    root / f"Harrison_22E_PTBR_parte{package}_de_4.zip", "w"
                ) as z:
                    z.writestr(
                        f"Parte_{package:02d}.md",
                        f"![FIGURA {package}-1]"
                        f"(imagens_parte_{package:02d}/fig_{package}-1_p9.png)\n\n"
                    )
            queue, summary = audit_directory(root)
            self.assertEqual(summary["figures_scanned"], 4)
            self.assertEqual(summary["manual_review"], 4)
            self.assertEqual(len(queue), 4)
            self.assertFalse(summary["original_source_changed"])
            self.assertFalse(summary["semantic_or_visual_review_completed"])


if __name__ == "__main__":
    unittest.main()
