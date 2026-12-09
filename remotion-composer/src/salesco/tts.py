import sys, json, wave, numpy as np, warnings
warnings.filterwarnings("ignore")
from piper import PiperVoice, SynthesisConfig
voice, ls, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
lines = json.load(open(sys.argv[4]))
d=f"/tmp/tts/vits-piper-tr_TR-{voice}"
v=PiperVoice.load(f"{d}/tr_TR-{voice}.onnx")
cfg=SynthesisConfig(length_scale=ls, noise_scale=0.55, noise_w_scale=0.7)
res=[]
for i,t in enumerate(lines):
    s=np.concatenate([c.audio_int16_array for c in v.synthesize(t,cfg)])
    idx=np.where(np.abs(s)>300)[0]; s=s[max(0,idx[0]-200):idx[-1]+1500]
    with wave.open(f"{out}_{i}.wav","wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(v.config.sample_rate); w.writeframes(s.tobytes())
    res.append(round(len(s)/v.config.sample_rate,2))
print(json.dumps(res), round(sum(res),2))
