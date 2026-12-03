"""Run the Pocket TTS Indonesian ONNX graphs locally.

The graph protocol follows Laras TTS by Urdemonlord (MIT).
See Laras-MIT.txt and https://github.com/Urdemonlord/laras-tts.
"""
from pathlib import Path
import subprocess
import numpy as np
import onnxruntime as ort
import sentencepiece as spm

D_TYPE = {'tensor(float)': np.float32, 'tensor(float16)': np.float16,
          'tensor(int64)': np.int64, 'tensor(bool)': np.bool_}


def start_session(path):
    opt = ort.SessionOptions()
    opt.intra_op_num_threads = 2
    opt.inter_op_num_threads = 1
    opt.enable_cpu_mem_arena = False
    return ort.InferenceSession(str(path), sess_options=opt, providers=['CPUExecutionProvider'])


def initial_states(session):
    return {item.name: np.zeros([dim if isinstance(dim, int) else 0 for dim in item.shape],
                                dtype=D_TYPE[item.type])
            for item in session.get_inputs() if item.name.startswith('state_')}


class Stateful:
    def __init__(self, session, output_names):
        self.session = session
        self.initial = initial_states(session)
        self.keys = tuple(self.initial)
        self.output_names = (*output_names, *('out_' + x for x in self.keys))
        self.ordinary = len(output_names)

    def step(self, states, **feeds):
        outputs = self.session.run(self.output_names, {**states, **feeds})
        return outputs[:self.ordinary], dict(zip(self.keys, outputs[self.ordinary:]))


class Voice:
    rate = 24000

    def __init__(self, models, reference):
        models = Path(models)
        self.tokenizer = spm.SentencePieceProcessor(model_file=str(models / 'tokenizer.model'))
        enc = start_session(models / 'mimi_encoder.onnx')
        self.text = start_session(models / 'text_conditioner.onnx')
        self.flow = start_session(models / 'flow_lm_flow_int8.onnx')
        decoder = start_session(models / 'mimi_decoder_int8.onnx')
        self.decoder = Stateful(decoder, [decoder.get_outputs()[0].name])
        self.decoder_input = decoder.get_inputs()[0].name
        self.main = Stateful(start_session(models / 'flow_lm_main_int8.onnx'), ['conditioning', 'eos_logit'])
        pcm = subprocess.check_output(['ffmpeg','-v','error','-i',str(reference),'-ac','1','-ar','24000','-f','f32le','-'])
        samples = np.frombuffer(pcm, dtype='<f4')
        active = np.flatnonzero(np.abs(samples) > .02)
        starts = max(0, int(active[0]) - 720)
        samples = samples[starts:starts + 240000]
        prompt = enc.run(None, {enc.get_inputs()[0].name: samples.reshape(1,1,-1)})[0]
        bos = np.load(models / 'bos_before_voice.npy').reshape(1,1,-1)
        self.empty_latent = np.empty((1,0,32), dtype=np.float32)
        self.empty_prompt = np.empty((1,0,1024), dtype=np.float32)
        _, self.voice_states = self.main.step(self.main.initial, sequence=self.empty_latent,
                                             text_embeddings=np.concatenate([bos, prompt], axis=1))

    def line(self, text, seed=803, temperature=.18):
        source = text.strip().replace('SehatWarga','Sehat Warga')
        if source[-1].isalnum():
            source += '.'
        ids = np.asarray([self.tokenizer.encode(source)], dtype=np.int64)
        embedded = self.text.run(None, {self.text.get_inputs()[0].name: ids})[0]
        _, states = self.main.step(self.voice_states, sequence=self.empty_latent, text_embeddings=embedded)
        previous = np.full((1,1,32), np.nan, dtype=np.float32)
        generator = np.random.default_rng(seed)
        points = []
        end = 0
        extra = 3 if len(text.split()) > 4 else 5
        maximum = min(290, max(55, len(text.split()) * 12))
        for idx in range(maximum):
            (condition, eos), states = self.main.step(states, sequence=previous, text_embeddings=self.empty_prompt)
            if not end and idx > 10 and eos.ravel()[0] > -3.15:
                end = idx + extra
            if end and idx >= end:
                break
            noise = generator.standard_normal((1,32),dtype=np.float32) * np.float32(np.sqrt(temperature))
            lifted = noise
            for start, stop in [(0,.5),(.5,1.)]:
                direction = self.flow.run(None, dict(c=condition.ravel(), s=np.array([[start]],dtype=np.float32),
                                                   t=np.array([[stop]],dtype=np.float32), x=lifted))[0]
                lifted = lifted + (stop-start) * direction
            previous = lifted.reshape(1,1,32)
            points.append(previous)
        if not end:
            print('EOS not reached:',text,flush=True)
        audio = []
        states = self.decoder.initial
        for point in points:
            (wave,), states = self.decoder.step(states, **{self.decoder_input:point})
            audio.append(wave.ravel())
        return np.concatenate(audio), bool(end)
