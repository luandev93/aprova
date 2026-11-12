#!/usr/bin/env python3
"""Create PRIVATE contact sheets for the unresolved original figure queue.

Requires Pillow. Refuses output inside the repository or an existing directory.
Nothing this tool generates is an editorial or medical approval.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path
import zipfile

from PIL import Image, ImageDraw, ImageOps
from harrison22e_figure_editorial_queue import audit_directory

ROOT = Path(__file__).resolve().parents[1]


def create(source: Path, output: Path):
    output = output.resolve()
    if output.is_relative_to(ROOT):
        raise ValueError('licensed previews must remain outside the repository')
    if output.exists():
        raise ValueError('refusing to overwrite an existing private review directory')
    ledger = json.loads((ROOT/'content/harrison-22e/manifests/packages-01-04-ledger.json').read_text())
    files = {}
    for package in ledger['packages']:
        path = source/package['file']
        if hashlib.sha256(path.read_bytes()).hexdigest() != package['sha256']:
            raise ValueError('source checksum mismatch')
        for part in package['parts']:
            files[part] = path
    queue, summary = audit_directory(source)
    output.mkdir(mode=0o700,parents=True)
    records, images = [], []
    for case,row in enumerate(queue,1):
        with zipfile.ZipFile(files[row['part']]) as archive:
            raw = archive.read(row['image'])
        image = Image.open(io.BytesIO(raw)); image.load()
        if image.format != 'PNG':
            raise ValueError('queue image is not PNG')
        records.append({'case':case,**row,'sha256':hashlib.sha256(raw).hexdigest(),'width':image.width,'height':image.height,'decoded':True,'medical_approval':False})
        images.append(image.convert('RGB'))
    sheets = []
    for batch in range((len(images)+11)//12):
        sheet = Image.new('RGB',(1500,1440),'#e7e7e7'); draw = ImageDraw.Draw(sheet)
        for offset in range(12):
            index = batch*12+offset
            if index >= len(images): break
            x,y = (offset%3)*500,(offset//3)*360
            thumb = ImageOps.contain(images[index],(480,315))
            sheet.paste(thumb,(x+(500-thumb.width)//2,y+28+(315-thumb.height)//2))
            row = records[index]
            draw.text((x+8,y+5),f"{row['case']:03d} P{row['part']:02d} {row['figure']} {row['width']}x{row['height']}",fill='black')
        path = output/f'private-contact-{batch+1:02d}.jpg'; sheet.save(path,quality=94)
        sheets.append({'file':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
    (output/'private-review-metadata.json').write_text(json.dumps({'summary':summary,'cases':records,'sheets':sheets,'warning':'Private licensed material. Do not upload previews to GitHub.'},indent=2))
    print(json.dumps({'png_decoded':len(records),'private_sheets':len(sheets),'editorial_approval':False,'images_published':False}))


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,required=True)
    parser.add_argument('--private-output',type=Path,required=True)
    args = parser.parse_args()
    create(args.source,args.private_output)
