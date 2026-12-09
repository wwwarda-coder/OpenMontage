import json, wave, numpy as np
SR=48000
def readwav(p):
    with wave.open(p) as w:
        sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    t=np.arange(int(len(x)*SR/sr))*sr/SR
    return np.interp(t,np.arange(len(x)),x)
def pad(dur, seed):
    t=np.arange(int(dur*SR))/SR
    roots={0:[110,164.81,220,261.63,329.63],1:[98,146.83,196,246.94,293.66],2:[87.31,130.81,174.61,220,261.63]}[seed]
    s=np.zeros_like(t)
    for i,f in enumerate(roots):
        for det in (-0.6,0.6):
            s+=np.sin(2*np.pi*(f+det)*t+i)*(0.5+0.5*np.sin(2*np.pi*t/(7+i)+i))/(1+i*0.3)
    # soft low-pass via moving average
    k=np.ones(40)/40; s=np.convolve(s,k,'same')
    env=np.minimum(1,t/2.0)*np.minimum(1,(dur-t)/1.5)
    s=s*env; return s/np.max(np.abs(s))
d=json.load(open('reels.json')); out={}
LEAD,GAP,TAIL=0.6,0.4,1.5
for n,(k,lines) in enumerate(d.items()):
    clips=[readwav(f'r/{k}_{i}.wav') for i in range(len(lines))]
    starts=[];t=LEAD
    for c in clips: starts.append(round(t,3)); t+=len(c)/SR+GAP
    dur=round(t-GAP+TAIL,2)
    v=np.zeros(int(dur*SR)+SR)
    for c,s in zip(clips,starts): v[int(s*SR):int(s*SR)+len(c)]+=c
    v=v[:int(dur*SR)]; v=v/np.max(np.abs(v))*0.89
    m=pad(dur,n)*0.06
    mix=np.clip(v+m,-1,1)
    st=np.stack([mix,mix],1)
    with wave.open(f'{k}_audio.wav','wb') as w:
        w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((st*32767).astype(np.int16).tobytes())
    out[k]={"dur":dur,"segs":[{"start":s,"end":round(s+len(c)/SR,3)} for s,c in zip(starts,clips)]}
json.dump(out,open('timings.json','w'),indent=1); print(json.dumps({k:v['dur'] for k,v in out.items()}))
