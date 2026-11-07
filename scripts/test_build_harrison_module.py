"""Unittests for the Harrison 10 sections / 15 Markdown staging builder."""
import json
import tempfile
import unittest
from pathlib import Path
from scripts.build_harrison_module import MappingError, build


class BuilderTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.sections = []
        self.names = []
        for sec in range(10):
            entries = []
            for sub in range(2 if sec < 5 else 1):
                name = f"sec{sec+1:02d}_part{sub+1:02d}.md"
                (self.root / name).write_text(
                    "### 15 Capitulo de exemplo\n\nTexto em portugues.\n\n"
                    "![FIGURA](imagens/parte_02/figure-1.png)\n\n"
                    "Mais um paragrafo de teste.\n",
                    encoding="utf-8",
                )
                entries.append({"path": name, "title": f"Arquivo {name}"})
                self.names.append(name)
            self.sections.append({"title": f"Secao {sec+1}", "files": entries})
        self.mapping = self.root / "map.json"
        self.save_mapping()

    def save_mapping(self):
        self.mapping.write_text(json.dumps({
            "schema_version": 1,
            "course": {
                "title": "Medicina Harrison",
                "slug": "medicina-harrison",
                "description": "Material de estudo privado.",
            },
            "sections": self.sections,
        }), encoding="utf-8")

    def test_ten_sections_fifteen_files_unpublished(self):
        payload, audit = build(self.mapping, self.root)
        self.assertEqual(len(payload["subjects"]), 10)
        self.assertEqual(audit["source_files"], 15)
        self.assertEqual(audit["lessons"], 15)
        self.assertFalse(payload["course"]["is_published"])
        self.assertEqual(payload["course"]["module_slug"], "medicina-harrison")
        self.assertEqual(payload["subjects"][0]["lessons"][0]["questions"], [])
        self.assertIn("![FIGURA]", payload["subjects"][0]["lessons"][0]["content_markdown"])

    def test_reject_missing_or_extra_sections(self):
        self.sections.pop()
        self.save_mapping()
        with self.assertRaises(MappingError):
            build(self.mapping, self.root)

    def test_reject_duplicate_files(self):
        self.sections[-1]["files"][0]["path"] = self.sections[0]["files"][0]["path"]
        self.save_mapping()
        with self.assertRaises(MappingError):
            build(self.mapping, self.root)

    def test_reject_path_traversal(self):
        self.sections[0]["files"][0]["path"] = "../outside.md"
        self.save_mapping()
        with self.assertRaises(MappingError):
            build(self.mapping, self.root)

    def test_reject_wrong_file_count(self):
        self.sections[0]["files"].pop()
        self.save_mapping()
        with self.assertRaises(MappingError):
            build(self.mapping, self.root)

    def test_reject_blank_document(self):
        (self.root / self.names[0]).write_text("   ", encoding="utf-8")
        with self.assertRaises(MappingError):
            build(self.mapping, self.root)


if __name__ == "__main__":
    unittest.main()
