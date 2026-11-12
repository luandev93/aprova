import unittest

from harrison_figure_corpus_audit import validate_links

class FigureCorpusAuditTests(unittest.TestCase):
    def setUp(self):
        self.questions=[f"I-{i}" for i in range(1,1282)]
        self.media=[]
        self.catalog=[]
        for i in range(1,119):
            f=f"I-{i}"
            self.media.append({"source_label":f"FIGURE {f}","question_source_id":f,
                               "user_supplied_zip_path":f"imagens/{f}.png","user_supplied_png_verified":True})
            self.catalog.append({"id":f,"source_id":f})
        self.media.append({"source_label":"FIGURE I-118A","question_source_id":"I-118",
                           "user_supplied_zip_path":"imagens/I-118A.png","user_supplied_png_verified":True})
        self.catalog.append({"id":"I-118A","source_id":"I-118"})

    def test_valid_119_figures_118_questions(self):
        result=validate_links(self.questions,self.media,self.catalog)
        self.assertEqual(result["status"],"PASS")
        self.assertEqual(result["linked_question_ids"],118)

    def test_orphan_rejected(self):
        self.media[0]["question_source_id"]="IX-999"
        with self.assertRaisesRegex(ValueError,"orphan"):
            validate_links(self.questions,self.media,self.catalog)

    def test_stale_catalog_rejected(self):
        self.catalog[0]["source_id"]="I-1000"
        with self.assertRaisesRegex(ValueError,"Go catalog"):
            validate_links(self.questions,self.media,self.catalog)

    def test_invalid_media_path_rejected(self):
        self.media[0]["user_supplied_zip_path"]="../../public/image.png"
        with self.assertRaisesRegex(ValueError,"incorrect ZIP path"):
            validate_links(self.questions,self.media,self.catalog)

if __name__=="__main__":
    unittest.main()
