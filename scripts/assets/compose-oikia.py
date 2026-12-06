"""Due partiture originali CC0. Richiede numpy e ffmpeg soltanto per ricreare gli OGG."""
from pathlib import Path
import subprocess
import numpy as np

OUT = Path(__file__).resolve().parents[2] / "public/assets/audio/music"
RATE = 32000
# Otto battute: accordo (fondamentale, terza, quinta) e linea melodica in MIDI.
walk = [
 ((50,54,57),[69,0,66,64,62,0]), ((47,50,54),[66,0,69,71,69,0]),
 ((55,59,62),[71,74,71,0,67,0]), ((45,49,52),[69,0,64,61,64,0]),
 ((50,54,57),[66,69,74,0,73,71]), ((55,59,62),[67,0,71,69,67,0]),
 ((45,49,52),[64,61,64,69,67,64]), ((50,54,57),[66,0,62,0,0,0])]
pause = [
 ((48,52,55),[72,76,79,0,76,72]), ((43,47,50),[71,74,77,74,0,67]),
 ((45,48,52),[69,72,76,0,72,69]), ((40,44,47),[68,71,76,71,68,0]),
 ((41,45,48),[69,72,77,76,77,81]), ((48,52,55),[79,0,76,72,67,0]),
 ((43,47,50),[74,71,67,77,74,71]), ((48,52,55),[72,0,60,0,72,0])]

def render(name, bars, step, comic):
    length = round(6*len(bars)*step*RATE)
    mix = np.zeros(length)
    def note(beat, midi, duration, instrument, gain):
        t = np.arange(round(duration*step*RATE))/RATE
        phase = 2*np.pi*440*2**((midi-69)/12)*t
        if instrument == 'reed':
            wave = sum(np.sin(h*phase)/h for h in (1,2,3,5)) + .3*np.sin(phase*1.006)
        elif instrument == 'pluck':
            wave = (np.sin(phase)+.42*np.sin(2*phase)+.22*np.sin(3*phase))*np.exp(-7*t)
        else:
            wave = np.sin(phase)+.22*np.sin(2*phase)
        envelope = np.minimum(1,t/.01)*np.minimum(1,(t[-1]-t)/.036)
        np.add.at(mix,(round(beat*step*RATE)+np.arange(len(t)))%length,wave*envelope*gain)
    for i,(chord,melody) in enumerate(bars):
        start = i*6
        for j,midi in enumerate(melody):
            if midi:
                note(start+j,midi,.77 if comic else 1.16,'reed' if comic else 'pluck',.22)
        for j in ([0,3] if comic else [0,4]):
            note(start+j,chord[0]-12 if j==0 else chord[2]-12,1.35,'bass',.20)
        for j in ([1,2,4,5] if comic else [2,4]):
            for pitch in chord:
                note(start+j,pitch+12,.58 if comic else .85,'pluck' if comic else 'reed',.044)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(RATE),'-ac','1','-i','-',
        '-af','loudnorm=I=-23:TP=-3:LRA=6','-ar',str(RATE),'-c:a','libvorbis','-q:a','5',
        OUT/(name+'.ogg')],input=mix.astype('<f4').tobytes(),check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',OUT/(name+'.ogg'),OUT/(name+'.wav')],check=True)
render('passo-del-ficus',walk,.29,False)
render('fermata-a-soffietto',pause,.18,True)
