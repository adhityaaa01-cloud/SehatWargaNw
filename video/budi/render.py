from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
import json
import math
import os
import subprocess
import sys
import wave

from PIL import Image, ImageDraw, ImageFont
from suara import fragments, root, work

project = root.parent.parent
media = root.parent / 'media'
output = root.parent / 'out'
width, height, fps = 1280, 720, 15
ink, pine, green, mint, paper, orange = '#102f32', '#133f3c', '#006b57', '#bff2d9', '#f5f5ee', '#ffbc80'
scenes = [line.split('|') for line in (root / 'adegan.txt').read_text().splitlines()]
alternate_assets = {
    'login.jpg': 'dashboard.jpg',
    'scheduleform.jpg': 'verified.jpg',
    'receipt.jpg': 'pay.jpg',
    'respond.jpg': 'reply.jpg',
}


def ff(*args, **kwargs):
    return subprocess.run(['ffmpeg', '-y', '-v', 'error', *map(str, args)], check=True, **kwargs)


@lru_cache
def font(size, bold):
    weight = 'Bold' if bold else 'Regular'
    return ImageFont.truetype(f'/usr/share/fonts/noto/NotoSans-{weight}.ttf', size)


def text(draw, pos, value, size, color=ink, bold=False, anchor=None):
    draw.text(pos, value, font=font(size, bold), fill=color, anchor=anchor)


def lines(draw, value, size, max_width, bold=False):
    result = ['']
    for word in value.split():
        candidate = (result[-1] + ' ' + word).strip()
        if draw.textlength(candidate, font=font(size, bold)) <= max_width:
            result[-1] = candidate
        else:
            result.append(word)
    return result


def rect(draw, bounds, color, radius=15, outline=None):
    draw.rounded_rectangle(bounds, radius=radius, fill=color, outline=outline, width=2)


def person(d, x, y, scale, top, motion=0, worried=False, phone=False, hair='#202d31'):
    def point(a, b):
        return (int(x + a * scale), int(y + b * scale))

    def stroke(coords, color, thickness):
        d.line([point(a, b) for a, b in coords], fill=color, width=max(1, int(thickness * scale)), joint='curve')

    def oval(a, b, c, e, color):
        d.ellipse((*point(a, b), *point(c, e)), fill=color)

    skin = '#b97850'
    oval(-66, 134, 68, 150, '#b1d6c6')
    for side in (-1, 1):
        swing = motion * side
        stroke([(side * 17, 62), (side * 23 + swing, 100), (side * 30 + swing, 135)], '#233846', 24)
        stroke([(side * 31 + swing, 137), (side * 40 + swing, 137)], '#102d36', 12)
    rect(d, (*point(-48, -35), *point(48, 76)), top, int(21 * scale))
    stroke([(-42, -14), (-63, 45 + motion), (-45, 56 + motion)], top, 19)
    oval(-52, 49 + motion, -34, 66 + motion, skin)
    if phone:
        stroke([(43, -10), (62, 34), (36, 5)], top, 19)
        rect(d, (*point(25, -23), *point(47, 18)), '#17313b', max(2, int(5 * scale)))
        rect(d, (*point(28, -19), *point(44, 10)), mint, max(2, int(2 * scale)))
        oval(37, 1, 53, 19, skin)
    else:
        stroke([(41, -11), (59, 39 - motion), (48, 57 - motion)], top, 19)
        oval(40, 48 - motion, 57, 67 - motion, skin)
    oval(-15, -53, 15, -22, skin)
    oval(-39, -110, 40, -40, skin)
    oval(-43, -112, 41, -73, hair)
    oval(-43, -98, -27, -63, hair)
    oval(-36, -81, -25, -68, skin)
    oval(-11, -78, -5, -72, ink)
    oval(19, -78, 25, -72, ink)
    a, b = point(0, -66)
    c, e = point(18, -52)
    d.arc((a, b, c, e), 190 if worried else 12, 350 if worried else 166, fill=ink, width=max(1, int(2 * scale)))


@lru_cache
def screenshot(asset):
    path = project / asset[1:] if asset.startswith('@') else media / asset
    if asset.endswith('.mp4'):
        extracted = work / (path.stem + '-preview.png')
        if not extracted.exists():
            ff('-ss', 4, '-i', path, '-frames:v', 1, '-threads', 1, extracted)
        path = extracted
    with Image.open(path) as source:
        image = source.convert('RGB')
    image.thumbnail((753, 423), Image.Resampling.LANCZOS)
    return image


def build_background(chapter, title, tag, asset):
    frame = Image.new('RGB', (width, height), paper)
    draw = ImageDraw.Draw(frame)
    text(draw, (52, 31), 'SEHATWARGA', 22, green, True)
    text(draw, (1228, 31), 'PROTOTIPE AKADEMIK', 16, green, True, 'ra')
    draw.line((52, 65, 1228, 65), fill='#c6dad1', width=2)
    text(draw, (52, 91), chapter, 17, green, True)
    for i, row in enumerate(lines(draw, title, 45, 365, True)):
        text(draw, (50, 131 + i * 53), row, 45, ink, True)
    for i, row in enumerate(lines(draw, tag, 25, 345)):
        text(draw, (52, 314 + i * 34), row, 25, pine)
    rect(draw, (427, 94, 1228, 553), '#dceee5', 25)
    if '.' in asset:
        image = screenshot(asset)
        rect(draw, (444, 108, 1211, 539), '#ffffff', 12)
        frame.paste(image, (444 + (768 - image.width)//2, 108 + (432 - image.height)//2))
        text(draw, (52, 515), 'Tangkapan layar akun demo', 15, green)
    return frame


def illustration(d, asset, t, index):
    rect(d, (442, 109, 1211, 538), '#dceee5', 19)
    phase = math.sin(t * 4)
    if asset == 'queue':
        rect(d, (825, 164, 1178, 307), '#ffffff', 17)
        text(d, (1001, 185), 'LOKET PENDAFTARAN', 21, green, True, 'ma')
        text(d, (1001, 225), 'Memanggil nomor 014', 26, ink, True, 'ma')
        for i, color in enumerate(('#004d62', '#bf6a39', '#704570', '#006b57')):
            person(d, 515 + i * 160, 375 - i * 12, .62, color, phase * 2, i == 0, hair='#3a2a32')
        rect(d, (462, 155, 752, 249), pine, 23)
        text(d, (489, 175), 'Nomor Budi', 20, mint)
        text(d, (489, 206), '038', 27, '#ffffff', True)
        return
    if asset == 'home':
        rect(d, (470, 137, 710, 292), '#f8fffc', 14)
        draw_light = 11 + int(4 * phase)
        d.ellipse((507-draw_light, 173-draw_light, 507+draw_light, 173+draw_light), fill=orange)
        d.line((590, 140, 590, 290), fill='#bfdfd2', width=4)
        d.line((470, 218, 710, 218), fill='#bfdfd2', width=4)
        rect(d, (474, 389, 726, 474), '#f3d1a8', 21)
        person(d, 665, 323 + phase * 2, 1.1, '#096c63', worried=True, phone=True)
        rect(d, (802, 163 + phase * 4, 1175, 321 + phase * 4), '#ffffff', 21)
        text(d, (831, 185 + phase*4), 'PENGINGAT', 18, green, True)
        text(d, (831, 223 + phase*4), 'Kontrol rutin', 34, ink, True)
        text(d, (831, 278 + phase*4), 'Rumah sakit mana, ya?', 22, pine)
        return
    if asset == 'scan':
        rect(d, (490, 205, 724, 385), '#ffffff', 20)
        rect(d, (509, 238, 706, 351), '#f1d4ac', 12)
        text(d, (607, 270), 'KEMASAN', 24, pine, True, 'ma')
        text(d, (607, 314), 'Nama · Nomor izin edar', 14, pine, False, 'ma')
        rect(d, (770, 137, 1147, 500), pine, 26)
        rect(d, (785, 150, 1132, 486), '#f9fffb', 18)
        text(d, (811, 180), 'Pindai kemasan', 28, green, True)
        rect(d, (811, 240, 1108, 384), mint, 12)
        steps = ['Ambil foto', 'Periksa pratinjau', 'Kirim gambar'] if index == 21 else ['Koreksi teks', 'Cocokkan ulang', 'Periksa rujukan']
        active = int(t / 3) % len(steps)
        for i, step in enumerate(steps):
            text(d, (837, 252 + i * 39), step, 20, green if i == active else pine, i == active)
        sweep = int(247 + 124 * ((t * .6) % 1))
        d.line((527, sweep, 689, sweep), fill=green, width=4)
        return
    rect(d, (859, 183, 1175, 488), '#fbfffd', 18)
    rect(d, (847, 170, 1186, 209), green, 9)
    text(d, (1018, 224), 'RUMAH SAKIT', 25, green, True, 'ma')
    d.rectangle((995, 278, 1040, 289), fill=green)
    d.rectangle((1012, 261, 1023, 306), fill=green)
    rect(d, (977, 337, 1061, 486), '#b9dcd0', 11)
    rect(d, (882, 335, 944, 384), '#cae6dc', 8)
    rect(d, (1091, 335, 1153, 384), '#cae6dc', 8)
    d.line((469, 502, 1184, 502), fill='#afd0c2', width=3)
    if asset == 'arrival':
        x = 525 + min(t / 12, 1) * 279
        person(d, x, 385 + phase*4, .8, '#096c63', phase*14, phone=True)
        rect(d, (479, 142, 794, 227), pine, 18)
        text(d, (501, 158), 'POLI JANTUNG · 09.00 WIB', 18, mint, True)
        text(d, (501, 188), 'Antrean 001', 25, '#ffffff', True)
    else:
        person(d, 616, 384 + phase*2, .81, '#096c63', phone=True)
        rect(d, (482, 147, 800, 225), pine, 19)
        text(d, (506, 168), 'Jadwal sudah di tangan', 24, '#ffffff', True)


def prepare(index, narration):
    clips = []
    cues = []
    cursor = 0.45
    for part, phrase in enumerate(fragments(narration)):
        key = f'{index:02}-{part:02}'
        wav_file = work / (key + '.wav')
        ff('-i', work / (key + '.mp3'), '-ar', 24000, '-ac', 1, wav_file)
        with wave.open(str(wav_file), 'rb') as audio:
            length = audio.getnframes() / audio.getframerate()
            clips.append((cursor, audio.readframes(audio.getnframes())))
        cues.append((cursor, cursor + length + .16, phrase))
        cursor += length + .25
    duration = math.ceil(max(12, cursor + .50) * fps) / fps
    samples = bytearray(round(duration * 24000) * 2)
    for start, clip in clips:
        offset = round(start * 24000) * 2
        samples[offset: offset + len(clip)] = clip
    with wave.open(str(work / f'voice-{index:02}.wav'), 'wb') as dest:
        dest.setparams((1, 2, 24000, 0, 'NONE', 'not compressed'))
        dest.writeframes(samples)
    return duration, cues


def render(index, scene, timing):
    chapter, title, tag, asset, _ = scene
    duration, cues = timing
    base = build_background(chapter, title, tag, asset)
    clip = work / f'scene-{index:02}.mp4'
    if os.environ.get('SEHATWARGA_RESUME_RENDER') == '1' and clip.exists():
        probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
                                'stream=codec_type,nb_frames', '-of', 'json', str(clip)],
                               capture_output=True, text=True)
        if probe.returncode == 0:
            streams = json.loads(probe.stdout).get('streams', [])
            if streams == [{'codec_type': 'video', 'nb_frames': str(round(duration * fps))}]:
                return
    alternate = None
    if asset in alternate_assets:
        other = build_background(chapter, title, tag, alternate_assets[asset])
        alternate, base = (base, other) if asset in {'receipt.jpg', 'scheduleform.jpg'} else (other, base)
    args = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
            '-s', f'{width}x{height}', '-r', str(fps), '-i', '-',
            '-c:v', 'libx264', '-threads', '2', '-preset', 'veryfast', '-crf', '19',
            '-pix_fmt', 'yuv420p', str(clip)]
    with subprocess.Popen(args, stdin=subprocess.PIPE) as proc:
        for frame_number in range(round(duration * fps)):
            t = frame_number / fps
            visible = alternate if alternate is not None and t >= cues[1][0] else base
            frame = visible.copy()
            draw = ImageDraw.Draw(frame)
            if '.' not in asset:
                illustration(draw, asset, t, index)
            else:
                # Keep the screenshot fully readable while the viewing frame shifts into place.
                offset = round(14 * max(0, 1 - t * 2.5)**2)
                if offset:
                    content = visible.crop((444, 108, 1212, 540))
                    rect(draw, (442, 106, 1213, 552), '#dceee5', 14)
                    frame.paste(content, (444, 108 + offset))
            rect(draw, (50, 574, 1230, 672), pine, 20)
            cue = next((line for a,b,line in cues if a <= t < b), '')
            if cue:
                wrapped = lines(draw, cue, 27, 1090)
                for i, row in enumerate(wrapped):
                    text(draw, (640, 621 + (i - (len(wrapped)-1)/2)*34), row, 27, '#ffffff', False, 'mm')
            rect(draw, (52, 689, 1228, 696), '#c6dad1', 4)
            ratio = (index + t / duration) / len(scenes)
            rect(draw, (52, 689, 52 + max(3, int(1176 * ratio)), 696), green, 4)
            proc.stdin.write(frame.tobytes())
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f'Gagal render adegan {index + 1}')
    print(f'Adegan {index+1}/{len(scenes)} selesai', flush=True)


def timestamp(sec):
    ms = round(sec * 1000)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'


if __name__ == '__main__':
    if len(sys.argv) > 1:
        index = int(sys.argv[1])
        image = build_background(*scenes[index][:4])
        if '.' not in scenes[index][3]:
            illustration(ImageDraw.Draw(image), scenes[index][3], 1, index)
        image.save(work / 'preview.png')
        sys.exit()
    with ThreadPoolExecutor(max_workers=4) as pool:
        timing = list(pool.map(prepare, range(len(scenes)), (scene[-1] for scene in scenes)))
        print(f'Durasi {sum(duration for duration, _ in timing):.2f} detik', flush=True)
        list(pool.map(render, range(len(scenes)), scenes, timing))
    manifest = work / 'concat.txt'
    manifest.write_text(''.join(f"file 'scene-{i:02}.mp4'\n" for i in range(len(scenes))))
    output.mkdir(exist_ok=True)
    soundtrack = work / 'narasi.wav'
    with wave.open(str(soundtrack), 'wb') as dest:
        dest.setparams((1, 2, 24000, 0, 'NONE', 'not compressed'))
        for index in range(len(scenes)):
            with wave.open(str(work / f'voice-{index:02}.wav'), 'rb') as source:
                dest.writeframes(source.readframes(source.getnframes()))
    ff('-f', 'concat', '-safe', 0, '-i', manifest, '-i', soundtrack,
       '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k',
       '-movflags', '+faststart', output / 'SehatWarga-Cerita-Budi.mp4')
    subs = []
    elapsed = 0
    for duration, cues in timing:
        for a, b, phrase in cues:
            subs.append(f'{len(subs)+1}\n{timestamp(elapsed+a)} --> {timestamp(elapsed+b)}\n{phrase}\n')
        elapsed += duration
    (output / 'SehatWarga-Cerita-Budi.srt').write_text('\n'.join(subs))
