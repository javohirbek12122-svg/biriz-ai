from pathlib import Path
from ctypes import *
import json,subprocess,numpy as np
import espeakng_loader as e
lib=e.load_library()
rate=lib.espeak_Initialize(2,0,str(Path(e.get_library_path()).parent).encode(),0)
assert rate>0
samples=[]
@CFUNCTYPE(c_int,POINTER(c_int16),c_int,c_void_p)
def got(data,n,events):
 if data and n:samples.append(string_at(data,n*2))
 return 0
lib.espeak_SetSynthCallback(got)
# Regenerate with espeakng-loader==0.2.4, numpy and Node. No user audio.
phrases=['ellik kilo','yuz kilo','ikki yuz kilo','uch yuz kilo','besh yuz kilo','bir tonna','oltmish besh millimetr','yetmish millimetr','yetmish besh millimetr','sakson millimetr','namunada kamida uchta qizil olma','namunada kamida ikkita yashil olma','namunada kamida ikkita sariq olma','faqat qizil','faqat yashil','faqat sariq']
phrases+=['yigirma kilo','o‘ttiz kilo','qirq kilo','qirq besh kilo','oltmish kilo','yetmish kilo','sakson kilo','to‘qson kilo','yuz ellik kilo','to‘rt yuz kilo','olti yuz kilo','yetti yuz kilo','sakkiz yuz kilo','to‘qqiz yuz kilo','ikki tonna','uch tonna','besh tonna','ellik millimetr','oltmish millimetr','sakson besh millimetr','to‘qson millimetr']
# Near-neighbours should not cause a conversion from pieces to tonnes.
reject=['bir dona','ikki dona','uch dona','besh dona','yuz dona','ikki yuz dona','besh yuz dona']
def synth(phrase,voice,speed):
    samples.clear()
    assert lib.espeak_SetVoiceByName(voice.encode())==0
    lib.espeak_SetParameter(1,speed,0)
    txt=phrase.encode()
    assert lib.espeak_Synth(txt,len(txt)+1,0,1,0,1|0x100,None,None)==0
    lib.espeak_Synchronize()
    pcm=np.frombuffer(b''.join(samples),dtype='<i2')
    return np.interp(np.arange(0,len(pcm),rate/16000),np.arange(len(pcm)),pcm).astype('<i2').tobytes()
import base64
refs=[[p if p not in reject else '',*[base64.b64encode(synth(p,voice,speed)).decode() for voice,speed in [('uz',161),('uz+f3',147),('uz+m3',135)]]] for p in phrases+reject]
lib.espeak_Terminate()
subprocess.run(['node','tools/sound.cjs'],input=json.dumps(refs),text=True,check=True)
