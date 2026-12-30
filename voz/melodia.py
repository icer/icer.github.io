"""Reescribe la melodía y el ritmo de una frase sin cambiar el timbre (PSOLA, solo numpy).

convertir(x, sr, palabras, cierre) -> audio con altura más clara, entonación más abierta y ritmo parejo.
"""
import numpy as np

ALTURA = 124        # Hz, centro de la voz. La toma original está en 109
RANGO = 9.0         # semitonos entre los tonos bajos y altos de cada frase
RITMO = 150         # palabras por minuto
PAUSA = .38         # segundos entre dos oraciones de la misma frase

def alturas(x, sr, lo=72, hi=260, paso=.005):
    k = sr // 8820; y = np.convolve(x, np.ones(k) / k, "same")[::k]; s = sr / k
    n = int(.036 * s); h = paso * s; L = np.arange(int(s / hi), int(s / lo) + 1)
    y = np.pad(y, (n // 2, n + L[-1] + 1)); tope = np.sqrt(np.mean(x ** 2)); f = []
    for i in range(int(len(x) / sr / paso)):
        a = y[int(i * h):int(i * h) + n]; ea = a @ a
        if np.sqrt(ea / n) < tope * .06: f.append(0); continue
        W = np.lib.stride_tricks.sliding_window_view(y[int(i * h) + L[0]:int(i * h) + L[-1] + n], n)
        c = W @ a / np.sqrt(ea * (W ** 2).sum(1) + 1e-12); m = c.max()
        if m < .62: f.append(0); continue
        j = int(np.argmax(c > m * .92))
        while j + 1 < len(c) and c[j + 1] > c[j]: j += 1
        f.append(s / L[j])
    f = np.array(f); g = f.copy()
    med = np.median(f[f > 0])
    for i in np.where(f > 0)[0]:                      # corrige saltos de octava y baches
        v = f[max(0, i - 7):i + 8]; v = v[v > 0]; m = np.median(v)
        g[i] = m if len(v) > 4 and abs(np.log2(f[i] / m)) > .22 else f[i]
        if len(v) < 5 or abs(np.log2(g[i] / med)) > 1.05: g[i] = 0
    return g

def suave(v, n):
    k = np.hanning(n + 2)[1:-1]; k /= k.sum(); return np.convolve(np.pad(v, n // 2, "edge"), k, "valid")[:len(v)]

def marcas(x, sr, f, paso):
    """Un punto por ciclo de la voz; cada 6 ms donde no hay tono."""
    P, V, t = [], [], 0
    while t < len(x) - 1:
        i = min(int(t / sr / paso), len(f) - 1)
        if f[i]:
            T = sr / f[i]; ini = not V or not V[-1]
            a, b = (int(t), int(t + T)) if ini else (int(t - .18 * T), int(t + .18 * T))
            a = max(a, 0); v = x[a:b + 1]
            if len(v) == 0: break
            p = a + int(np.argmax(v)); p = max(p, P[-1] + 1) if P else p
            P.append(p); V.append(True); t = p + T
        else:
            P.append(int(t)); V.append(False); t += .006 * sr
    return np.array(P), np.array(V)

def convertir(x, sr, palabras, cierre=0.0, paso=.005):
    f = alturas(x, sr, paso=paso); son = f > 0; n = len(f); st = 12 * np.log2(np.where(son, f, 1))
    med = np.median(st[son]); rango = np.subtract(*np.percentile(st[son], [90, 10]))
    abre = np.clip(RANGO / rango, .9, 2.4)
    cont = np.interp(np.arange(n), np.where(son)[0], st[son]); lenta = suave(cont, 25)
    nueva = 12 * np.log2(ALTURA) + (lenta - med) * abre + (cont - lenta)
    ult = np.where(son)[0][-1]; u = np.clip((np.arange(n) - (ult - 90)) / 90, 0, 1); nueva += cierre * u ** 2
    centro = 12 * np.log2(ALTURA); nueva = centro + 11 * np.tanh((nueva - centro) / 11)
    # Ritmo: estira o aprieta la voz, y deja las pausas en un largo fijo
    E = np.array([np.sqrt(np.mean(x[int(i * paso * sr):int((i + 1) * paso * sr)] ** 2)) for i in range(n)])
    calla = suave(E, 7) < np.percentile(E, 95) * .05; vel = np.ones(n); i = 0; quieto = 0
    while i < n:
        j = i
        while j < n and calla[j] == calla[i]: j += 1
        if calla[i] and (j - i) * paso > .2 and 0 < i and j < n:
            vel[i:j] = PAUSA / ((j - i) * paso); quieto += j - i
        i = j
    habla = (n - quieto) * paso; pausas = PAUSA * (quieto > 0)
    est = np.clip((60 * palabras / RITMO - pausas) / habla, .9, 1.16)
    vel[vel == 1] = est; destino = np.concatenate([[0], np.cumsum(vel * paso)]); origen = np.arange(n + 1) * paso
    P, V = marcas(x, sr, f, paso); y = np.zeros(int(destino[-1] * sr) + sr // 5); w = np.zeros_like(y); t = 0.0
    while t < destino[-1]:
        ta = np.interp(t, destino, origen); k = int(np.argmin(np.abs(P - ta * sr))); i = min(int(ta / paso), n - 1)
        if V[k]:
            a = P[k] - P[k - 1] if k and V[k - 1] else sr / (f[i] or ALTURA)
            T = int(np.clip(a, sr / 280, sr / 65)); av = 2 ** (-nueva[i] / 12)
        else: T = int(.006 * sr); av = .006
        c = int(t * sr); r = np.arange(-T, T + 1); q = P[k] + r; d = c + r
        ok = (q >= 0) & (q < len(x)) & (d >= 0) & (d < len(y)); h = (.5 + .5 * np.cos(np.pi * r / T))[ok]
        y[d[ok]] += x[q[ok]] * h; w[d[ok]] += h; t += av
    y /= np.maximum(suave(w, 441), .35)
    return y[:int(destino[-1] * sr)], dict(altura=2 ** (med / 12), rango=rango, abre=abre, estira=est)
