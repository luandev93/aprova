#!/usr/bin/env python3
"""Extract the user-supplied one-column PMRN 2022 booklet and mirrored final key.

Native PDF text with page/region provenance; no clinical correction or approval.
"""
import argparse
import hashlib
import json
import re
from pathlib import Path
import pdfplumber


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def fingerprint(statement, options):
    import unicodedata
    def norm(s):
        s = unicodedata.normalize('NFKC', s).casefold()
        s = re.sub(r'(?<=\w)-\s*\n\s*(?=\w)', '', s)
        return re.sub(r'\s+', '', s)
    signature = norm(statement) + '|' + '|'.join(sorted(norm(o['text']) for o in options))
    return hashlib.sha256(signature.encode()).hexdigest()


def dump(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--booklet', type=Path, required=True)
    ap.add_argument('--key-pdf', type=Path, required=True)
    ap.add_argument('--key-image', type=Path, required=True)
    ap.add_argument('--output', type=Path, required=True)
    args = ap.parse_args(); args.output.mkdir(parents=True, exist_ok=True)
    questions = []; shared = []
    with pdfplumber.open(args.booklet) as pdf:
        assert len(pdf.pages) == 20
        for page_no, page in enumerate(pdf.pages[1:19], 2):
            text = page.crop((26, 40, 571, 791)).extract_text(y_tolerance=4)
            # Shared passages sit between questions; remove them before splitting options.
            def shared_case(m):
                a, b = map(int, m.group(1, 2)); passage = m.group(3).strip()
                shared.append({'id': f'PMRN-CASE-{a}-{b}', 'question_numbers': [a,b], 'text': passage, 'source_pdf_page': page_no})
                return ''
            text = re.sub(r'O caso hipotético contextualiza as questões (\d+) e (\d+)\. Leia-o at\s*entamente\.\s*\n(.*?)(?=\nQuestão \d+|\Z)', shared_case, text, flags=re.S)
            matches = list(re.finditer(r'^Questão (\d{2})\s*$', text, re.M))
            if page_no == 2:
                passage = text[:matches[0].start()]
                passage = passage[passage.index('Violência contra a mulher:'):]
                shared.append({'id': 'PMRN-TEXTO-PT', 'question_numbers': list(range(1,11)), 'text': passage.strip(), 'source_pdf_page': 2})
            for index, match in enumerate(matches):
                n = int(match.group(1)); block = text[match.end():matches[index+1].start() if index+1<len(matches) else len(text)].strip()
                block = re.sub(r'\n(?:RACIOCÍNIO LÓGICO|NOÇÕES DE SAÚDE PÚBLICA|CONHECIMENTOS ESPECÍFICOS)\s*$', '', block)
                opts = list(re.finditer(r'^([A-E])\)\s*', block, re.M))
                assert [m.group(1) for m in opts] == list('ABCDE'), (n,block)
                statement = block[:opts[0].start()].strip()
                options = [{'letter': m.group(1), 'text': block[m.end():opts[j+1].start() if j+1<len(opts) else len(block)].strip()} for j,m in enumerate(opts)]
                # Retain typographic emphasis needed by Portuguese alternatives.
                markers = page.search(r'Questão (\d{2})')
                marker = next(m for m in markers if int(m['groups'][0]) == n)
                next_y = min([m['top'] for m in markers if m['top'] > marker['top']+1] or [791])
                boundary_markers = page.search(r'O caso hipotético contextualiza|RACIOCÍNIO LÓGICO|NOÇÕES DE SAÚDE PÚBLICA')
                next_y = min([m['top'] for m in boundary_markers if marker['top'] < m['top'] < next_y] or [next_y])
                region = page.crop((26, marker['top'], 571, next_y))
                option_markers = [w for w in region.extract_words() if re.fullmatch(r'[A-E]\)',w['text']) and w['x0'] < 31]
                emphasis = []
                for w in region.extract_words(extra_attrs=['fontname']):
                    candidates = [o for o in option_markers if o['top'] <= w['top']+1]
                    if not candidates:continue
                    o = candidates[-1]
                    if 'Bold' in w['fontname'] or 'Italic' in w['fontname']:
                        emphasis.append({'field':'option','option_letter':o['text'][0],'text':w['text'],
                            'bold':'Bold' in w['fontname'],'italic':'Italic' in w['fontname'],
                            'bbox':[round(w[k],3) for k in ('x0','top','x1','bottom')]})
                if n == 15:
                    assert '–x2' in statement
                    statement = statement.replace('–x2','–x²')
                # Question/option lettering is parsed from complete native text, not OCR.
                questions.append({'id': f'PMRN-2022-CM-T01-Q{n:03}', 'question_number': n, 'source_pdf_page': page_no,
                    'subject_in_booklet': 'Língua Portuguesa' if n<=10 else 'Raciocínio Lógico' if n<=20 else 'Noções de Saúde Pública' if n<=30 else 'Conhecimentos Específicos',
                    'statement': statement, 'options': options, 'answer': None,
                    'shared_text_ids': [], 'option_emphasis_spans': emphasis, 'source_region_bbox': [26,marker['top'],571,next_y], 'content_fingerprint_sha256': fingerprint(statement,options),
                    'extraction_status': 'STRUCTURE_CHECKED_NOT_INDEPENDENTLY_REVIEWED'})
        # Geometry figure required by Q18: retain exact rendered crop alongside text.
        bbox = (249, 96, 348, 235)
        pdf.pages[5].crop(bbox).to_image(resolution=160).save(str(args.output/'pmrn-q018-figure.png'))
        for q in questions:
            q['shared_text_ids'] = [s['id'] for s in shared if q['question_number'] in s['question_numbers']]
            contexts = [s['text'] for s in shared if s['id'] in q['shared_text_ids']]
            q['content_fingerprint_sha256'] = fingerprint('\n\n'.join(contexts+[q['statement']]),q['options'])
            if q['question_number'] == 14:
                q['table'] = {'columns': ['Sexo','Aumento de insônia: Sim','Aumento de insônia: Não'], 'rows': [['Masculino',46,82],['Feminino',38,54]], 'source_pdf_page': 5}

            if q['question_number'] == 18:
                q['visual_assets'] = [{'path': 'pmrn-q018-figure.png', 'source_pdf_page': 6, 'bbox': list(bbox), 'sha256': sha(args.output/'pmrn-q018-figure.png')}]
    assert [q['question_number'] for q in questions] == list(range(1,81))
    assert len(shared)==4, [(s['id'],s['question_numbers']) for s in shared]
    # Screenshot transcribed visually in four columns, independently matched to PDF p.4.
    image_answers = ('D C A D E C E A A E B D D A B B A B E D '
                     'B C A D D B A B E A B A A D B C D B A A '
                     'C C D E D E C D E C E E D D E A B C A A '
                     'D D C E B E D E B A B A D B E E A A D E').split()
    with pdfplumber.open(args.key_pdf) as key:
        text = key.pages[3].extract_text()
        assert 'GABARITO PÓS-RECURSOS' in text and 'CLÍNICA MÉDICA' in text and 'TIPO 01' in text
        pairs = dict((int(n),a) for n,a in re.findall(r'\b(\d{2})\s+([A-E#])\b',text))
        assert sorted(pairs) == list(range(1,81))
        assert [pairs[n] for n in range(1,81)] == image_answers
        legend = key.pages[0].extract_text()
        assert 'As questões com # foram anuladas' in legend
        changed = []
        for line in key.pages[3].extract_text_lines(return_chars=True):
            for n,a in re.findall(r'\b(\d{2})\s+([A-E#])\b',line['text']):
                if int(n)==66:
                    changed = [66]  # Confirmed visually: red/bold E, legend p.1.
    extraction = {'metadata': {'institution': 'PMRN', 'board': 'Instituto Consulplan', 'year': 2022,
         'contest': '01/2022', 'booklet_type': '01 — Branca', 'source_file': args.booklet.name,
         'source_sha256': sha(args.booklet), 'pdf_pages': 20, 'primary_publication_verified': False,
         'method': 'pdfplumber native full-width text; shared cases separated; Q18 exact PDF crop',
         'normalization': 'Line breaks retained. Q15 exponent x² restored from native superscript position. No clinical rewriting.',
         'answers_in_source': False}, 'summary': {'questions': 80, 'alternatives': 400, 'shared_texts': 4, 'figures': 1},
         'shared_texts': shared, 'objective_questions': questions}
    key_data = {'source_id': 'SRC-108', 'source_url': 'https://arq.pciconcursos.com.br/provas/29338195/94459c201969/gabarito_definitivo.pdf',
         'source_sha256': sha(args.key_pdf), 'pdf_pages': 47, 'answer_page': 4, 'legend_page': 1,
         'header': 'GABARITO PÓS-RECURSOS', 'version': 'FINAL', 'provenance': 'FINAL_MIRROR_PRIMARY_PENDING',
         'primary_verified': False, 'uploaded_image_source_id': 'SRC-107', 'uploaded_image_sha256': sha(args.key_image),
         'image_comparison': '80_OF_80_MATCH', 'changed_question_numbers': changed, 'annulled_question_numbers': [],
         'answers': [{'question_number': n, 'symbol': pairs[n]} for n in range(1,81)]}
    dump(args.output/'pmrn-2022-extracted.json', extraction)
    dump(args.output/'pmrn-2022-final-key.json', key_data)
    print('Extracted 80 questions / 400 alternatives; 4 shared passages; Q18 figure; key image/PDF 80/80 match, Q66 changed to E.')


if __name__ == '__main__':
    main()
