import tempfile
import unittest
import zipfile
from collections import Counter
from pathlib import Path

from harrison22e_caption_review import audit, classify_following


class Harrison22ECaptionReviewTest(unittest.TestCase):
    def test_following_content_categories(self):
        self.assertEqual(classify_following(["![FIGURA 2-1](imagens_parte_02/fig_2-1_p5.png)"]),
                         "outra_imagem_em_sequencia")
        self.assertEqual(classify_following(["**37**"]), "marcador_ou_texto_curto_apos_figura")
        self.assertEqual(classify_following(["Texto clínico longo " * 7]),
                         "texto_corrido_apos_figura")

    def test_four_archives_triage_without_rewriting_source(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            sources = (
                "![FIGURA 1-1](imagens_parte_01/fig_1-1_p1.png)\n\n**38**\n",
                "![FIGURA 2-1](imagens_parte_02/fig_2-1_p2.png)\n"
                "![FIGURA 2-2](imagens_parte_02/fig_2-2_p3.png)\n\n",
                "![FIGURA 3-1](imagens_parte_03/fig_3-1_p4.png)\n\n"
                + "Texto editorial sintético e suficientemente extenso. " * 3 + "\n",
                "![FIGURA 4-1](imagens_parte_04/fig_4-1_p5.png)\n\n"
                "**FIGURA 4-1** Legenda original válida.\n\n",
            )
            original = []
            for package_no, source in enumerate(sources, 1):
                path = root / f"Harrison_22E_PTBR_parte{package_no}_de_4.zip"
                with zipfile.ZipFile(path, "w") as archive:
                    archive.writestr(f"Parte_{package_no:02d}.md", source)
                original.append(path.read_bytes())
            rows, summary = audit(root)
            self.assertEqual(summary["source_figures_inspected"], 5)
            self.assertEqual(summary["strict_caption_matches"], 1)
            self.assertEqual(summary["needs_manual_review"], 4)
            counts = Counter(row["next_content_type"] for row in rows)
            self.assertEqual(counts["marcador_ou_texto_curto_apos_figura"], 1)
            self.assertEqual(counts["sem_texto_posterior_na_janela"], 1)
            self.assertEqual(counts["outra_imagem_em_sequencia"], 1)
            self.assertEqual(counts["texto_corrido_apos_figura"], 1)
            for package_no in range(1, 5):
                path = root / f"Harrison_22E_PTBR_parte{package_no}_de_4.zip"
                self.assertEqual(path.read_bytes(), original[package_no - 1])


if __name__ == "__main__":
    unittest.main()
