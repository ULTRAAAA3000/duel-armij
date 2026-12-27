"""Собирает голоса героев: python3 voice/make.py <папка модели supertonic-3 для sherpa-onnx> <рабочая папка>
Модель: github.com/k2-fsa/sherpa-onnx, релиз tts-models, sherpa-onnx-supertonic-3-tts-int8-2026-05-11 (MIT). Нужны sherpa-onnx, numpy, soundfile, ffmpeg.
У каждого героя свой голос: смесь двух из десяти голосов модели, своя высота, скорость и обработка."""
import sys, json, struct, subprocess, os, re
import numpy as np, soundfile as sf
M, W = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__))
# герой: голос a, голос b, доля b, полутона, скорость, обработка. Голоса 0-4 женские, 5-9 мужские
V = dict(guard=(5,8,.4,-1,1.0,''), witch=(0,3,.3,0,1.08,''), chief=(9,7,.5,-3,1.0,'grit'), engineer=(6,8,.2,1,1.12,''),
 illusion=(7,5,.5,2,.95,'double'), necro=(8,9,.6,-4,.86,'hall'), spy=(4,2,.4,-1,1.0,''), storm=(7,9,.3,-2,1.0,'hall'),
 frost=(2,4,.5,0,.9,'ice'), druid=(8,6,.5,-1,.86,''), giant=(9,8,.3,-6,.8,'deep'), vampire=(5,7,.5,-2,.9,'room'),
 alchemist=(6,5,.6,3,1.18,''), wind=(1,0,.4,1,1.02,'air'), bard=(1,3,.5,2,1.05,''), gunner=(9,5,.5,-1,1.08,'grit'),
 chrono=(8,7,.5,0,.92,'tick'), beast=(3,2,.5,0,1.06,''), emperor=(6,7,.3,5,1.05,''), yeti=(7,9,.6,-7,.82,'deep'),
 whaler=(8,9,.4,-3,.96,'grit'), explorer=(5,6,.5,0,1.06,'radio'), oracle=(4,0,.5,1,.86,'hall'), captain=(9,7,.2,-3,.88,'ghost'),
 dawn=(5,6,.3,0,.95,'room'), shade=(4,1,.3,-2,.94,'double'), miner=(6,9,.5,-2,1.12,'grit'), keeper=(7,8,.6,-2,.9,''),
 hunter=(2,3,.3,-1,1.0,''), runes=(8,5,.3,-4,.88,'room'), plague=(7,6,.5,0,.92,'mask'), dragon=(3,4,.4,-1,1.1,''),
 abbot=(5,9,.3,-1,.84,'room'), mirror=(2,0,.5,2,.94,'glass'), dice=(6,5,.2,0,1.16,''), general=(9,6,.4,0,1.12,''),
 cook=(0,2,.5,-2,1.08,''), tinker=(6,8,.5,3,1.14,''), raven=(4,3,.6,-3,.92,'double'), tide=(1,4,.5,-1,.92,'water'),
 smith=(9,8,.6,-4,.96,''), astro=(5,8,.6,1,.92,'air'), thorn=(3,0,.6,-2,.96,''), magnet=(7,6,.7,1,1.02,'robot'),
 boar=(9,7,.6,-4,1.04,'grit'), banshee=(1,2,.6,3,.88,'ghost'), mason=(5,7,.3,1,1.0,''), phoenix=(6,1,.5,4,1.04,''))
R = 22050
FX = dict(room='aecho=0.8:0.7:35|60:0.22|0.14', hall='aecho=0.8:0.75:70|140|230:0.32|0.22|0.14', ghost='vibrato=f=5:d=0.35,aecho=0.8:0.8:90|180|300:0.45|0.32|0.2',
 ice='treble=g=6:f=4500,aecho=0.8:0.6:45|95:0.25|0.18', glass='treble=g=7:f=4000,chorus=0.7:0.8:22|31:0.35|0.3:0.6|0.9:1.5|2', double='chorus=0.7:0.8:28|41:0.4|0.32:0.4|0.6:2|1.6',
 deep='bass=g=7:f=130,acompressor=threshold=-18dB:ratio=4', grit='acrusher=bits=9:mode=log:mix=0.35:samples=1,bass=g=3:f=160', air='highpass=f=180,treble=g=5:f=5000,aecho=0.8:0.6:55:0.2',
 radio='highpass=f=420,lowpass=f=3300,acompressor=threshold=-20dB:ratio=5', mask='lowpass=f=1900,bass=g=4:f=240,aecho=0.8:0.6:14:0.35', robot='aecho=0.85:0.75:9|18:0.55|0.35,chorus=0.7:0.7:16:0.4:0.8:1.2',
 water='chorus=0.7:0.8:35|52:0.4|0.3:0.25|0.4:3|2.4,aecho=0.8:0.6:80:0.22', tick='aecho=0.8:0.7:120|240:0.24|0.12')
def voices():
    raw = open(M + 'voice.bin', 'rb').read(); n, a, b, n2, c, d = struct.unpack('<6q', raw[:48]); f = np.frombuffer(raw[48:], '<f4')
    t, p = f[:n*a*b].reshape(n, a*b), f[n*a*b:].reshape(n, c*d); mix = lambda z: np.stack([z[v[0]]*(1-v[2]) + z[v[1]]*v[2] for v in V.values()])
    open(W + 'voice.bin', 'wb').write(struct.pack('<6q', len(V), a, b, len(V), c, d) + mix(t).astype('<f4').tobytes() + mix(p).astype('<f4').tobytes())
def lines():
    s = open(HERE + '/../game/lines.js', encoding='utf8').read(); s = s[s.index('`')+1:]; s = s[:s.index('`')]
    for l in s.strip().split('\n'):
        k, *a = l.split('|')
        for i, x in enumerate(a): yield k, ('en', 'ru')[i // 5], i % 5, x
def main():
    import sherpa_onnx as so
    os.makedirs(W + 'wav', exist_ok=True); os.makedirs(W + 'mp3', exist_ok=True); voices()
    part, parts, only = int(os.environ.get('PART', 0)), int(os.environ.get('PARTS', 1)), os.environ.get('ONLY', '').split()
    st = so.OfflineTtsSupertonicModelConfig(duration_predictor=M+'duration_predictor.int8.onnx', text_encoder=M+'text_encoder.int8.onnx', vector_estimator=M+'vector_estimator.int8.onnx', vocoder=M+'vocoder.int8.onnx', tts_json=M+'tts.json', unicode_indexer=M+'unicode_indexer.bin', voice_style=W+'voice.bin')
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=st, num_threads=max(1, 4 // parts)))); keys = list(V)
    for n, (k, lg, i, text) in enumerate(lines()):
        name = f'{k}_{lg}_{i}'
        if n % parts != part or (only and name not in only) or (not only and os.path.exists(W + f'mp3/{name}.mp3')): continue
        g = so.GenerationConfig(); g.sid = keys.index(k); g.num_steps = 12 if only else 10; g.speed = V[k][4]; g.extra['lang'] = lg
        a = tts.generate(re.sub(r'\.\.+|\?\.\.', ',', text) if text.endswith('...') is False else text[:-3] + '.', g); sf.write(W + f'wav/{name}.wav', a.samples, a.sample_rate)
        fx = [f'rubberband=pitch={2 ** (V[k][3] / 12):.4f}'] if V[k][3] else []
        if V[k][5]: fx += ['apad=pad_dur=0.35', FX[V[k][5]]]
        fx += ['silenceremove=start_periods=1:start_threshold=-42dB', 'areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse', 'loudnorm=I=-15:TP=-1.5:LRA=7', f'aresample={R}']
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', W + f'wav/{name}.wav', '-af', ','.join(fx), '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '32k', '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', W + f'mp3/{name}.mp3'], check=True)
if __name__ == '__main__': main()
