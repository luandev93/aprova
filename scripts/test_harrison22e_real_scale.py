"""Full-size synthetic Harrison 22E workload, with no textbook text or images.

Original ZIPs are used solely to derive the (bytes, lines) per part fixture.
This test never accesses or distributes the originals. Use disposable PG only.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
import tempfile
import unittest
import zipfile

from harrison22e_bundle_audit import validate_bundle
from harrison22e_import_bundle_staging import audited_bundle, apply_bundle
from harrison22e_import_staging import assert_staging

# (Markdown bytes, lines), measured across the four user-provided originals.
# No original prose, captions or image bytes are embedded in this test.
PART_SIZES = {
    1:(750262,9629), 2:(2851355,40466), 3:(103318,1420),
    4:(3386386,46082), 5:(7021146,91913), 6:(2300650,31712),
    7:(691960,9497), 8:(466359,6084), 9:(780721,10862),
    10:(2043173,27671), 11:(1641513,21163), 12:(2970228,40134),
    13:(2412135,32332), 14:(224736,3043), 15:(249201,3450),
    16:(491742,6666), 17:(138192,1954), 18:(193666,2539),
    19:(106364,1611), 20:(679470,8771),
}
# (first chapter, last chapter, source PNG count, source package number)
PART_INDEX = {
    1:(1,13,32,1), 2:(14,70,234,3), 3:(71,72,6,2),
    4:(73,123,179,4), 5:(124,242,348,1), 6:(243,294,301,2),
    7:(295,310,46,1), 8:(311,318,29,3), 9:(319,331,35,3),
    10:(332,359,163,4), 11:(360,387,109,4), 12:(388,432,169,2),
    13:(433,468,114,3), 14:(469,472,12,2), 15:(473,478,26,1),
    16:(479,484,41,3), 17:(485,487,15,1), 18:(488,489,18,3),
    19:(490,492,2,3), 20:(493,505,47,2),
}


def pad_text_to_original_dimensions(base: bytes, bytes_target: int, lines_target: int) -> bytes:
    """Pad only synthetic filler; exact UTF-8 bytes and newline-based lines."""
    current_lines = base.count(b'\n')+1
    pending_lines = lines_target-current_lines
    remaining = bytes_target-len(base)
    if pending_lines<=0 or remaining<=pending_lines:
        raise ValueError('source dimensions smaller than synthetic preamble')
    # Emit real blank paragraph boundaries every 12 lines; no content claims.
    full_lines = pending_lines-pending_lines//12
    chars_to_add = remaining-pending_lines
    base_len,extra = divmod(chars_to_add,full_lines)
    chunks=[]
    filled=0
    for index in range(pending_lines):
        if (index+1)%12==0:
            chunks.append(b'\n')
        else:
            length=base_len+(1 if filled<extra else 0)
            filled+=1
            chunks.append(b'x'*length+b'\n')
    result=base+b''.join(chunks)
    assert len(result)==bytes_target, (len(result),bytes_target)
    assert result.count(b'\n')+1==lines_target
    return result


def make_synthetic_scaled_bundle(root: Path) -> Path:
    for package_no in range(1,5):
        archive_path = root/f'Harrison_22E_PTBR_parte{package_no}_de_4.zip'
        with zipfile.ZipFile(archive_path,'w',compression=zipfile.ZIP_DEFLATED) as z:
            for part,(first,last,images,source_package) in PART_INDEX.items():
                if package_no!=source_package:continue
                chapters=[f'- **{"Capitulo" if n==170 else "Capítulo"} {n}** — {n} Conteúdo de teste {n} _(p. {n+40})_'
                          for n in range(first,last+1)]
                paths=[f'imagens_parte_{part:02d}/fig_{part}-{i}_p{i+40}.png' for i in range(1,images+1)]
                md=(f'# PARTE {part:02d} — PARTE {part} LEITURA SINTÉTICA\n\n'
                    +'## Resumo da Parte\n\n'+'\n'.join(chapters)+'\n\n---\n'
                    +'\n\n'.join(f'![FIGURA {part}-{i}]({p})' for i,p in enumerate(paths,1))
                    +'\n\nTeste sintético.\n').encode('utf8')
                scaled=pad_text_to_original_dimensions(md,*PART_SIZES[part])
                z.writestr(f'Parte_{part:02d}.md',scaled)
                for i,p in enumerate(paths,1):
                    z.writestr(p,b'\x89PNG\r\n\x1a\n'+f'fake-figure-{part}-{i}'.encode())
    audit=validate_bundle(root)
    if not audit['passed']:
        raise AssertionError('synthetic bundle invalid: '+str(audit['issues']))
    ledger={'packages':[{'number':entry['number'],'sha256':entry['sha256'],
                          'parts':sorted(p['number'] for p in audit['parts'] if p['package']==entry['number'])}
                         for entry in audit['packages']]}
    path=root/'synthetic-volume-ledger.json'
    path.write_text(json.dumps(ledger),encoding='utf8')
    return path


class FullSizeHarrisonImportTest(unittest.TestCase):
    def test_original_scale_and_atomic_postgres_import(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            ledger=make_synthetic_scaled_bundle(root)
            report=audited_bundle(root,ledger)
            self.assertEqual(report['totals']['chapters'],505)
            self.assertEqual(report['totals']['figures'],1926)
            self.assertEqual(len(report['parts']),20)
            # Verify every part matches the original file's dimensions, using
            # only synthetic characters and fake signed PNG bytes.
            for package_no in range(1,5):
                with zipfile.ZipFile(root/f'Harrison_22E_PTBR_parte{package_no}_de_4.zip') as z:
                    for filename in z.namelist():
                        if not filename.endswith('.md'):continue
                        part=int(filename[6:8])
                        source=z.read(filename)
                        self.assertEqual((len(source),source.count(b'\n')+1),PART_SIZES[part])
            self.assertEqual(sum(x[0] for x in PART_SIZES.values()),29502577)
            self.assertEqual(sum(x[1] for x in PART_SIZES.values()),396999)
            if os.getenv('APROVA_HARRISON22E_TEST_DB')!='ephemeral-ci':
                return
            dsn=os.environ['DATABASE_URL']
            assert_staging(dsn,'staging')
            import psycopg
            first=apply_bundle(root,dsn,ledger)
            self.assertEqual((first['parts'],first['readings'],first['chapters_indexed_only']),(20,20,505))
            self.assertFalse(first['published'])
            with psycopg.connect(dsn) as conn:
                with conn.cursor() as cur:
                    cur.execute('''SELECT COUNT(*),SUM(OCTET_LENGTH(l.content_markdown)),
                                  SUM(LENGTH(l.content_markdown)-LENGTH(REPLACE(l.content_markdown,E'\n',''))+1)
                                   FROM lessons l JOIN subjects s ON s.id=l.subject_id
                                   JOIN courses c ON c.id=s.course_id
                                   WHERE c.slug='harrison-22e-medicina' ''')
                    self.assertEqual(tuple(cur.fetchone()),(20,29502577,396999))
                    cur.execute('SELECT COUNT(*) FROM user_question_attempts')
                    self.assertEqual(cur.fetchone()[0],0)
                    cur.execute('''SELECT c.is_published,m.is_active FROM courses c JOIN modules m
                                   ON m.id=c.module_id WHERE c.slug='harrison-22e-medicina' ''')
                    self.assertEqual(tuple(cur.fetchone()),(False,False))
            again=apply_bundle(root,dsn,ledger)
            self.assertEqual(sum(len(r['unchanged_parts']) for r in again['archive_results']),20)
            self.assertEqual(sum(r['unchanged_chapters'] for r in again['archive_results']),505)


if __name__=='__main__':
    unittest.main()
