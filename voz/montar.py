#!/usr/bin/env python3
"""Corta una toma en frases, le da el tono de Giro y la monta en el sitio.

  python3 voz/montar.py toma.m4a                 # corta y muestra las frases encontradas
  python3 voz/montar.py toma.m4a --tono cine     # corta, filtra y monta
  --tono    cercano | natural | cine | giro   (cercano reescribe melodía y ritmo, ver melodia.py)
  --usar    qué trozos usar, en orden de guion, si hubo repeticiones: 1,2,4,5...
  --idioma  es (por defecto) | en
  --solo    monta solo estas líneas y conserva las demás: crear,mandar,cuidar
"""
import argparse, json, re, subprocess, sys, tempfile, wave
from array import array
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
# Tono: cambio de altura de la voz (1 = igual) y ecualización propia
TONOS = {
    "cercano": (1.00, "equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=330:t=q:w=1.1:g=-2.5,equalizer=f=5200:t=q:w=1:g=1.5,deesser=i=.35"),
    "natural": (1.00, "equalizer=f=180:t=q:w=1:g=1.5"),
    "cine":    (0.93, "equalizer=f=130:t=q:w=.9:g=4,equalizer=f=420:t=q:w=1.2:g=-2.5,aecho=.9:.5:23|41:.10|.06"),
    "giro":    (1.07, "equalizer=f=900:t=q:w=1.4:g=2,equalizer=f=2400:t=q:w=1.5:g=2.5,aecho=.9:.6:9|17:.16|.09"),
}

def ff(*a):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-y", *map(str, a)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[-900:])
    return r.stderr

def ids(idioma):
    js = 'global.window={};require("./js/dialogo.js");console.log(JSON.stringify(window.GUIA.lineas))'
    d = json.loads(subprocess.check_output(["node", "-e", js], cwd=RAIZ))
    return [(k, v[idioma]) for k, v in d.items()]

def trozos(toma, pausa):
    media = float(re.search(r"mean_volume: (-?[\d.]+)", ff("-i", toma, "-af", "volumedetect", "-f", "null", "-")).group(1))
    log = ff("-i", toma, "-af", f"highpass=f=90,silencedetect=n={media - 9:.0f}dB:d={pausa}", "-f", "null", "-")
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).groups(); fin = int(h) * 3600 + int(m) * 60 + float(s)
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)] + [fin]
    ter = [0.0] + [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    return [(max(0, a - .08), min(fin, b + .18)) for a, b in zip(ter, ini) if b - a > .45]

def melodia(toma, a, b, texto, cierre, salida):
    import numpy as np
    from melodia import convertir
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        ff("-ss", a, "-t", b - a, "-i", toma, "-ac", 1, "-ar", 44100, "-af", "highpass=f=75,afftdn=nr=10:nf=-62", t.name)
        with wave.open(t.name) as w: x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
    y, _ = convertir(x, 44100, len(texto.split()), cierre)
    y = np.int16(np.clip(y / max(1e-6, abs(y).max()) * .8, -1, 1) * 32767)
    with wave.open(salida, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(44100); w.writeframes(y.tobytes())

# Frases que invitan: cierran hacia arriba (semitonos)
CIERRE = {"inicio": 2.5, "areas": 1.5, "trabajo": 1.5, "contacto": 2.0}

def boca(mp3):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        ff("-i", mp3, "-ac", 1, "-ar", 8000, t.name)
        with wave.open(t.name) as w: x = array("h", w.readframes(w.getnframes()))
    n = 320; e = [sum(abs(v) for v in x[i:i + n]) / n for i in range(0, len(x), n)]; tope = sorted(e)[int(len(e) * .95)] or 1
    return [min(9, round(9 * v / tope)) for v in e]

p = argparse.ArgumentParser(); p.add_argument("toma"); p.add_argument("--tono", choices=TONOS); p.add_argument("--usar"); p.add_argument("--idioma", default="es"); p.add_argument("--pausa", type=float, default=1.3); p.add_argument("--salida"); p.add_argument("--solo"); p.add_argument("--cortes", help="inicio-fin en segundos, separados por coma")
o = p.parse_args(); lineas = ids(o.idioma)
if o.solo:
    pedidas = o.solo.split(","); textos = dict(lineas); faltan = [k for k in pedidas if k not in textos]
    if faltan: sys.exit("No existen en dialogo.js: " + ", ".join(faltan))
    lineas = [(k, textos[k]) for k in pedidas]
T = [(float(a) - .08, float(b) + .2) for a, b in (c.split("-") for c in o.cortes.split(","))] if o.cortes else trozos(o.toma, o.pausa)
print(f"{len(T)} frases encontradas, el guion tiene {len(lineas)}")
for i, (a, b) in enumerate(T, 1): print(f"  {i:2}  {a:6.1f}s  dura {b - a:4.1f}s")
if not o.tono: sys.exit()
U = [int(x) - 1 for x in o.usar.split(",")] if o.usar else list(range(len(T)))
if len(U) != len(lineas): sys.exit("No calzan: indica --usar con los trozos correctos.")
alto, eq = TONOS[o.tono]
base = Path(o.salida) if o.salida else RAIZ / "voz" / o.idioma; base.mkdir(parents=True, exist_ok=True); bocas = {}
for (k, texto), u in zip(lineas, U):
    a, b = T[u]; f = base / f"{k}.mp3"; fuente = ["-ss", a, "-t", b - a, "-i", o.toma]
    if o.tono == "cercano":
        tmp = tempfile.NamedTemporaryFile(suffix=".wav"); melodia(o.toma, a, b, texto, CIERRE.get(k, 0), tmp.name); fuente = ["-i", tmp.name]
    ff(*fuente, "-ac", 1, "-ar", 44100, "-af",
       f"highpass=f=75,afftdn=nr=8:nf=-62,asetrate={44100 * alto:.0f},aresample=44100,atempo={1 / alto:.4f},{eq},"
       "equalizer=f=3600:t=q:w=1.2:g=2,acompressor=threshold=-22dB:ratio=3:attack=8:release=160:makeup=2,"
       f"loudnorm=I=-17:TP=-1.5:LRA=7,aresample=44100,afade=t=in:st=0:d=0.04,apad=pad_dur=0.12", "-c:a", "libmp3lame", "-b:a", "96k", f)
    bocas[k] = boca(f)
print("Audios en", base)
if o.salida: sys.exit()
j = RAIZ / "js/bocas.js"; t = j.read_text(); d = json.loads(re.search(r"BOCAS = (\{.*\});", t, re.S).group(1)); d[o.idioma] = {**d.get(o.idioma, {}), **bocas} if o.solo else bocas
j.write_text("/* Movimiento de la boca, lo escribe voz/montar.py */\nwindow.BOCAS = " + json.dumps(d, separators=(",", ":")) + ";\n")
g = RAIZ / "js/dialogo.js"; t = g.read_text(); g.write_text(re.sub(rf"(grabadas: \{{.*?{o.idioma}: )\[[^\]]*\]", lambda m: m.group(1) + json.dumps(list(d[o.idioma])), t, count=1))
