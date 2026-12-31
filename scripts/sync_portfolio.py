"""Add only Orion's case study, demo and carousel entry to an existing portfolio."""
import argparse
import re
import shutil
import tempfile
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('portfolio', type=Path, nargs='?', default=Path.home()/'hireedward')
parser.add_argument('--dry-run', action='store_true')
args = parser.parse_args()
target = args.portfolio.resolve()
source = Path(__file__).resolve().parents[1]/'dist'
home = target/'index.html'
if not home.is_file() or target == source:
    parser.error('Select the existing Hire Edward portfolio directory.')
original = home.read_bytes().decode()
start, end = '<!-- ORION_PROJECT_CARD_START -->','<!-- ORION_PROJECT_CARD_END -->'
card = start+"""
<article class="mission orion-project-mission">
<a aria-label="Explore Orion National Bank" class="mission-visual project-cover-card" href="orion-national-bank.html">
<img alt="Orion National Bank constellation card" class="platform-project-cover" decoding="async" loading="lazy" src="orion-demo/orion-card.webp"></a>
<div class="mission-body"><div class="mission-type">MICROSOFT / BANKING CX</div>
<h3><a href="orion-national-bank.html">Orion National Bank</a></h3>
<p>Explore a Dynamics 365 Contact Center lab and three simulated handoffs from customer chat to a card specialist.</p>
<div class="tags"><span>Dynamics 365</span><span>Dataverse</span><span>Routing</span></div>
<a class="text-link" href="orion-national-bank.html">Explore architecture</a>
</div></article>
"""+end
track = re.search(r"""<div\b[^>]*\bid=["']projects-track["'][^>]*>""", original)
if not track:
    parser.error('No unique projects-track found. No changes made.')
if start in original or end in original:
    if original.count(start)!=1 or original.count(end)!=1 or original.index(start)>original.index(end):
        parser.error('Review the existing Orion markers before updating.')
    updated = original[:original.index(start)]+card+original[original.index(end)+len(end):]
else:
    if 'orion-national-bank.html' in original:
        parser.error('Orion already appears without managed markers. Review manually.')
    if any((target/path).exists() for path in ('orion-assets','orion-demo','orion-national-bank.html')):
        parser.error('Existing Orion files found. Review before adding.')
    updated = original[:track.end()]+'\n'+card+original[track.end():]
files = {Path('orion-national-bank.html'):(source/'index.html').read_bytes()}
for folder in ('orion-demo','orion-assets'):
    for f in (source/folder).glob('*'):
        if f.is_file():
            files[f.relative_to(source)] = f.read_bytes()
demo = Path('orion-demo/index.html')
files[demo] = files[demo].replace(b'../index.html#architecture',b'../orion-national-bank.html#architecture')
for relative in files:
    if not (target/relative).resolve().is_relative_to(target):
        parser.error('Unsafe target path')
print('Portfolio:',target, ' • Orion files:',len(files), ' • Update carousel:',updated!=original)
if args.dry_run:
    raise SystemExit()
backup = Path(tempfile.mkdtemp(prefix='orion-backup-',dir=target.parent))
for path,data in [*files.items(),(Path('index.html'),updated.encode())]:
    dest = target/path
    if dest.exists():
        if data == dest.read_bytes():
            continue
        (backup/path).parent.mkdir(exist_ok=True, parents=True)
        shutil.copy2(dest,backup/path)
    dest.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as f:
        f.write(data)
    tmp=Path(f.name)
    tmp.chmod(0o644)
    tmp.replace(dest)
print('Previous versions:',backup)
print('Local files only. No cloud deployment performed.')
