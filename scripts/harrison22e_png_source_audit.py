#!/usr/bin/env python3
"""Decode the original private PNG corpus; export only counts and a hash.

This is a local-source check, not a new HTTP audit or editorial approval.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import zipfile
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def audit(source):
    ledger=json.loads((ROOT/'content/harrison-22e/manifests/packages-01-04-ledger.json').read_text())
    items=[];failures=[];uniform=[];transparent=[]
    for package in ledger['packages']:
        path=source/package['file']
        if hashlib.sha256(path.read_bytes()).hexdigest()!=package['sha256']:
            raise ValueError('source checksum mismatch')
        with zipfile.ZipFile(path) as archive:
            for name in archive.namelist():
                if not name.endswith('.png'):continue
                raw=archive.read(name);items.append((name,hashlib.sha256(raw).hexdigest()))
                try:
                    image=Image.open(io.BytesIO(raw));image.load()
                    if image.format!='PNG':raise ValueError('not PNG')
                    if image.mode=='RGBA' and image.getchannel('A').getextrema()[1]==0:transparent.append(name)
                    if all(lo==hi for lo,hi in image.convert('RGB').getextrema()):uniform.append(name)
                except Exception as error:
                    failures.append({'image':name,'error_type':type(error).__name__})
    if len(items)!=1926:raise ValueError('unexpected source PNG inventory')
    return {'result':'PASS' if not failures and not uniform and not transparent else 'REVIEW_REQUIRED','original_png_count':len(items),'decoded':len(items)-len(failures),'decode_failures':failures,'uniform_image_candidates':uniform,'fully_transparent_images':transparent,'inventory_sha256':hashlib.sha256(json.dumps(sorted(items)).encode()).hexdigest(),'http_sha256_audit_reused':True,'new_http_requests':0,'source_changed':False,'medical_or_caption_approval':False}


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--source',type=Path,required=True);parser.add_argument('--out',type=Path,required=True);args=parser.parse_args()
    result=audit(args.source)
    with args.out.open('x') as output:json.dump(result,output,indent=2)
    print(json.dumps(result))
