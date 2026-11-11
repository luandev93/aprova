import tempfile
import unittest
import zipfile
from pathlib import Path

from harrison22e_prepare import scan_archive
from harrison22e_import_staging import assert_staging

SOURCE = ('# PARTE 01 — PARTE 1 A Profissão da Medicina\n'
          '## Resumo da Parte\n'
          '- **Capítulo 1** — 1 A Prática da Medicina _(p. 44)_\n'
          '- **Capítulo 2** — 2 Promovendo a Boa Saúde _(p. 51)_\n'
          '![FIGURA 1-1](imagens_parte_01/fig_1-1_p44.png)\n')


class ZIPAuditTest(unittest.TestCase):
    def makezip(self, root, **other):
        filename = root / 'source.zip'
        with zipfile.ZipFile(filename, 'w') as z:
            z.writestr('Parte_01.md', SOURCE)
            z.writestr('imagens_parte_01/fig_1-1_p44.png', b'\x89PNG\r\n\x1a\n')
            for path, data in other.items():
                z.writestr(path, data)
        return filename

    def test_valid_archive_has_verifiable_manifest_and_no_fake_qa(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            report = scan_archive(self.makezip(root), extract_to=root / 'extracted')
            self.assertEqual(report['total_chapters_indexed'], 2)
            self.assertEqual(report['total_images'], 1)
            self.assertEqual(report['total_images_referenced'], 1)
            self.assertEqual(report['issues'], [])
            self.assertFalse(report['parts'][0]['chapter_index'][0]['content_span_verified'])
            self.assertEqual(report['parts'][0]['questions_state'], 'NONE_VERIFIED')
            # Extraction copies raw bytes, so the round-trip must compare as
            # UTF-8 explicitly; read_text() defaults to the platform locale
            # (cp1252 on Windows) and would corrupt em dashes and accents.
            self.assertEqual(
                (root / 'extracted' / 'Parte_01.md').read_text(encoding='utf-8'),
                SOURCE,
            )

    def test_traversal_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            with self.assertRaisesRegex(ValueError, 'insegura'):
                scan_archive(self.makezip(root, **{'../outside.txt': 'forbidden'}), extract_to=None)

    def test_unaccented_capitulo_index_is_not_lost(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            archive = root / 'source.zip'
            text = (SOURCE +
                    '- **Capitulo 170** — 170 Infecções por Espécies Pseudomonas _(p. 1350)_\n')
            with zipfile.ZipFile(archive, 'w') as z:
                z.writestr('Parte_01.md', text)
                z.writestr('imagens_parte_01/fig_1-1_p44.png', b'\x89PNG\r\n\x1a\n')
            report = scan_archive(archive, extract_to=None)
            self.assertIn(170, [c['number'] for c in report['parts'][0]['chapter_index']])

    def test_missing_image_reported(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            path = root / 'source.zip'
            with zipfile.ZipFile(path, 'w') as z:
                z.writestr('Parte_01.md', SOURCE)
            result = scan_archive(path, extract_to=None)
            self.assertEqual(result['issues'][0]['type'], 'missing_image')

    def test_apply_cannot_target_unapproved_database(self):
        with self.assertRaises(ValueError):
            assert_staging('postgres://localhost/prod', 'none')
        with self.assertRaises(ValueError):
            assert_staging('postgres://aprova-db/production', 'staging')


if __name__ == '__main__':
    unittest.main()
