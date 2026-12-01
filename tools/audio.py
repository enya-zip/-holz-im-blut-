from pathlib import Path
import numpy as np,wave
asset_dir=Path('app/public/assets');sr=22050;beat=60/116;duration=64*4*beat
out=np.zeros(int(sr*duration),dtype=np.float32)
def note(at,hz,length,amp,wood=False):
 n=int(length*sr);t=np.arange(n)/sr
 sig=(np.sin(2*np.pi*hz*t)+(.42 if wood else .18)*np.sin(2*np.pi*hz*(2.76 if wood else 2)*t))*np.exp(-t*(16 if wood else 7))
 sig*=np.minimum(1,t/.004)*amp
 start=int(at*sr);end=min(len(out),start+n)
 if end>start:out[start:end]+=sig[:end-start]
roots=[110,130.81,146.83,98];notes=[220,261.63,293.66,329.63,392,440,523.25]
for bar in range(64):
 bass=roots[(bar//4)%4]
 for b in range(4):
  at=(bar*4+b)*beat;note(at,68,.19,.28,True);note(at,bass,.28,.14)
  if b%2==1:note(at,720,.09,.12,True)
  for half in range(2):note(at+half*beat/2,1750+(bar%3)*180,.035,.025,True)
  if b in ([0,2,3] if bar%8<4 else [0,1,2,3]):note(at+beat*.5,notes[(bar*3+b*2+(bar//8))%7],.38,.085,True)
  if bar%4==3 and b==3:note(at+beat*.75,659.25,.16,.07,True)
out*=np.minimum(1,np.arange(len(out))/(sr*.03));out*=.34/np.max(np.abs(out))
with wave.open(str(asset_dir/'music.wav'),'wb') as f:
 f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes((out*32767).astype('<i2').tobytes())
print('Music:',round(duration,1),'seconds, peak:',round(20*np.log10(np.max(np.abs(out))),1),'dBFS')

