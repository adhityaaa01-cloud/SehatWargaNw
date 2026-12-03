"""Make Indonesian narration and the original score at the edited cue times."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import wave

import numpy as np
from pocket_voice import Voice

ROOT = Path(__file__).resolve().parents[1]
STORY = json.loads((ROOT / "src/story.json").read_text())
OUT = ROOT / "public/audio"
RATE = 48000
FPS = 30

# These are direction notes for individual takes, with modest pitch adjustment.
PITCH = {
    "pagi": (1.009, 0.996, 1.008, 1.018),
    "bingung": (1.037, 1.020, 0.992, 1.005),
    "portal": (1.016, 1.009, 1.002),
    "status": (0.990, 0.998, 1.014, 1.008),
    "asisten": (1.015, 1.008, 1.010, 0.997, 1.001),
    "berangkat": (1.014, 1.009, 0.986),
}

def ff_audio(samples, input_rate, filters):
    command = [
        "ffmpeg", "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(input_rate),
        "-i", "pipe:0", "-af", filters, "-f", "f32le", "-ac", "1", "-ar", str(RATE), "pipe:1",
    ]
    result = subprocess.run(command, input=samples.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(result.stdout, dtype="<f4").copy()


def write_wav(path, samples):
    raw = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as track:
        track.setnchannels(1 if samples.ndim == 1 else samples.shape[1])
        track.setsampwidth(2)
        track.setframerate(RATE)
        track.writeframes(raw.tobytes())


def caption_lines(text):
    if len(text) <= 47:
        return [text]
    words = text.split()
    choices = []
    for i in range(1, len(words)):
        left = " ".join(words[:i])
        right = " ".join(words[i:])
        if max(len(left), len(right)) <= 51:
            balance = abs(len(left) - len(right))
            boundary = 12 if left.endswith((",", ".", "?")) else 0
            choices.append((balance - boundary, left, right))
    if not choices:
        raise ValueError(f"Teks takarir terlalu panjang: {text}")
    _, left, right = min(choices)
    return [left, right]


def active_speech(samples, rate):
    step=rate//100
    n=len(samples)//step
    blocks=samples[:n*step].reshape(n,step)
    envelope=(blocks**2).mean(axis=1)**.5
    loud=np.flatnonzero(envelope > max(.005,envelope.max()*.041))
    if loud.size == 0:
        raise RuntimeError('Silent output')
    return samples[max(0,loud[0]-4)*step:min(n,loud[-1]+7)*step]


def processed(raw, target_seconds, pitch=1):
    speed=len(raw)/24000/target_seconds
    clip=ff_audio(
        raw,24000,
        f'highpass=f=72,lowpass=f=10000,aresample={RATE},rubberband=tempo={speed:.7f}:pitch={pitch:.4f}:formant=preserved,'
        'acompressor=threshold=0.12:ratio=1.75:attack=12:release=110',
    )
    strong=clip[np.abs(clip)>.014]
    clip*=min(3.0,.131/float(np.sqrt(np.mean(strong**2))))
    fade=min(480,len(clip)//3)
    clip[:fade]*=np.linspace(0,1,fade,dtype=np.float32)
    clip[-fade:]*=np.linspace(1,0,fade,dtype=np.float32)
    return clip, speed


def choose(voice, text, target_seconds):
    candidates = []
    for index, seed in enumerate((1337, 2671, 3193)):
        raw, reached_end = voice.line(text, seed=seed, temperature=.20 if index == 0 else .12)
        clip = active_speech(raw, voice.rate)
        ratio = len(clip) / voice.rate / target_seconds
        if reached_end:
            candidates.append((abs(np.log(ratio)), clip))
            if .86 <= ratio <= 1.17:
                break
    if not candidates:
        raise RuntimeError(f"Narator belum menyelesaikan frasa: {text}")
    return min(candidates, key=lambda item: item[0])[1]


def render_narration(narrator, timing, selected):
    tracks = []
    offset = 0
    for meta, scene in zip(timing, STORY, strict=True):
        name = scene["id"]
        if meta["id"] != name or meta["frames"] != scene["seconds"] * FPS:
            raise ValueError(f"Durasi adegan {name} harus disesuaikan di src/timing.json")
        meta["start"] = offset
        offset += meta["frames"]
        samples_per_frame = RATE // FPS
        length = meta["frames"] * samples_per_frame
        audio_path = OUT / f"{name}.wav"
        if selected and name != selected:
            with wave.open(str(audio_path), "rb") as track:
                raw = track.readframes(length)
                tracks.append(np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32767)
            continue
        track = np.zeros(length, dtype=np.float32)
        for i, (cue, (text, _gap)) in enumerate(zip(meta["captions"], scene["cues"], strict=True)):
            start = cue["in"] * samples_per_frame
            end = cue["out"] * samples_per_frame
            target = (cue["out"] - cue["in"] - 3) / FPS
            raw = choose(narrator, text, target)
            original_pitch = PITCH.get(name, (1,1,1,1,1))[i]
            samples, tempo = processed(raw, target, 1 + (original_pitch-1)*.48)
            length_limited = min(len(samples), end-start)
            track[start:start+length_limited] = samples[:length_limited]
            cue["lines"] = caption_lines(text)
            print(f"{name} {i+1:2} · tempo {tempo:.2f} · {text}", flush=True)
        write_wav(audio_path, track)
        tracks.append(track)
    return np.concatenate(tracks)


def tone(buffer, time, note, strength, length, color, pan):
    start = round(time * RATE)
    count = min(round(length * RATE), buffer.shape[0] - start)
    if start < 0 or count <= 0:
        return
    t = np.arange(count, dtype=np.float32) / RATE
    hz = 440 * 2 ** ((note - 69) / 12)
    attack, decay, high = color
    shape = np.minimum(t / attack, 1) * np.exp(-decay * t) * np.minimum((length - t) / .09, 1)
    sound = strength * shape * (
        np.sin(2 * np.pi * hz * t) + high * np.sin(4 * np.pi * hz * t)
        + high / 3 * np.sin(6 * np.pi * hz * t)
    )
    buffer[start : start + count, 0] += sound * (1 - pan)
    buffer[start : start + count, 1] += sound * pan


def bed(voice, timing):
    music = np.zeros((len(voice), 2), dtype=np.float32)
    measures = [(48, 55, 60, 64), (45, 55, 59, 64), (41, 53, 57, 60), (43, 53, 59, 62)]
    cycle = [0, 2, 1, 3, 2, 1]
    n = math.ceil(len(voice) / RATE / 3.60)
    for measure in range(n):
        chord = measures[measure % len(measures)]
        for pos, key in enumerate(cycle):
            when = 0.26 + measure * 3.60 + pos * .60
            tone(music, when, chord[key] + (12 if pos in (3, 5) else 0),
                 .018 if pos in (0, 3) else .012, 1.34, (.019, 2.7, .19), .37 + .24 * (pos % 2))
        tone(music, .22 + measure * 3.60, chord[0] - 12, .026, 2.9, (.155, 1.18, .10), .5)
        if measure % 4 == 3:
            tone(music, 1.42 + measure * 3.60, chord[2] + 19, .009, 1.9, (.06, 2.0, .15), .7)
    step = RATE // FPS
    duck = np.ones(len(voice) // step, dtype=np.float32)
    for scene in timing:
        for cue in scene["captions"]:
            first = max(0, scene["start"] + cue["in"] - 5)
            end = scene["start"] + cue["out"] + 7
            duck[first:end] = .37
    smooth = np.convolve(np.pad(duck, (8, 8), mode="edge"), np.ones(17) / 17, mode="valid")
    music *= np.interp(np.arange(len(voice)), np.arange(len(duck)) * step, smooth).astype(np.float32)[:, None]
    music[:RATE] *= np.linspace(.12, 1, RATE)[:, None]
    music[-RATE * 2:] *= np.linspace(1, 0, RATE * 2)[:, None]
    fx = np.zeros_like(music)
    by_id = {scene["id"]: scene["start"] / FPS for scene in timing}
    for scene, when, note in [("pagi", 8.6, 78), ("portal", 3.60, 76),
                              ("pengajuan", 13.75, 79), ("status", 11.6, 74), ("berangkat", 10.1, 76)]:
        tone(fx, by_id[scene] + when, note, .028, .48, (.009, 7.5, .28), .54)
        tone(fx, by_id[scene] + when + .078, note + 7, .012, .42, (.011, 8, .15), .46)
    # Generate a quiet, filtered exhale for Budi's reaction.
    generator = np.random.default_rng(15)
    breath = ff_audio(generator.normal(0, .05, RATE).astype(np.float32),
                      RATE, "highpass=f=360,lowpass=f=1250")
    begin = round(12.85 * RATE)
    breath *= np.sin(np.linspace(0, np.pi, len(breath))) ** 1.6
    fx[begin : begin + len(breath)] += breath[:, None] * .72
    write_wav(OUT / "music-and-effects.wav", music + fx)
    mix = music + fx + voice[:, None] * .89
    return np.tanh(mix * 1.07) / 1.07


def stamp(frame):
    ms = round(frame * 1000 / FPS)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"


def save_text(timing):
    for scene in timing:
        for before, after in zip(scene["captions"], scene["captions"][1:]):
            before["out"] = min(before["out"], after["in"])
    (ROOT / "src/timing.json").write_text(json.dumps(timing, ensure_ascii=False, indent=2) + "\n")
    subs = []
    storyboard = ["# Storyboard dan naskah SehatWarga", "",
                  "Durasi mengikuti timeline produksi 30 fps. Audio dibuat per adegan dan takarir memakai batas klip audio tiap frasa.", ""]
    for scene, story in zip(timing, STORY):
        start, stop = scene["start"], scene["start"] + scene["frames"]
        storyboard.extend([f"## {stamp(start)[3:8]}–{stamp(stop)[3:8]} · {story['title']}", "",
                           story["visual"], "", " ".join(line for line, _ in story["cues"]), ""])
        for cue in scene["captions"]:
            subs.append(f"{len(subs)+1}\n{stamp(start+cue['in'])} --> {stamp(start+cue['out'])}\n"
                        + "\n".join(cue["lines"]))
    (ROOT / "out/SehatWarga.srt").write_text("\n\n".join(subs) + "\n")
    (ROOT / "Storyboard-dan-Naskah.md").write_text("\n".join(storyboard))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("model", type=Path, help="Folder ONNX Pocket TTS Bahasa Indonesia")
    parser.add_argument("--reference", type=Path, default=OUT / "referensi-common-voice.mp3")
    parser.add_argument("--scene", choices=[scene["id"] for scene in STORY])
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    timing = json.loads((ROOT / "src/timing.json").read_text())
    voice = render_narration(Voice(args.model, args.reference), timing, args.scene)
    write_wav(OUT / "mix.wav", bed(voice, timing))
    save_text(timing)
