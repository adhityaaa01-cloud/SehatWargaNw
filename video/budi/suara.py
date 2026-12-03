from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode
import re
import subprocess

root = Path(__file__).resolve().parent
work = Path('/tmp/sehatwarga-budi')
work.mkdir(exist_ok=True)


def fragments(text):
    return re.split(r'(?<=\.) +', text)


def download(job):
    name, text = job
    dest = work / (name + '.mp3')
    if dest.exists() and dest.stat().st_size > 0:
        return
    query = urlencode(dict(ie='UTF-8', client='tw-ob', tl='id', q=text))
    temporary = dest.with_suffix('.part')
    subprocess.run(['curl','-fsSL','--max-time','18','--retry','2',
                    'https://translate.google.com/translate_tts?' + query,
                    '-o',str(temporary)], check=True)
    temporary.rename(dest)


if __name__ == '__main__':
    jobs = []
    for index, line in enumerate((root / 'adegan.txt').read_text().splitlines()):
        narration = line.split('|')[-1]
        for part, phrase in enumerate(fragments(narration)):
            jobs.append((f'{index:02}-{part:02}', phrase))
    with ThreadPoolExecutor(max_workers=5) as pool:
        list(pool.map(download, jobs))
    print(f'{len(jobs)} potongan narasi siap.')
