"""Packt das Sprachmodell Supertonic 3 (int8, von sherpa-onnx) und den Rechenkern von onnxruntime-web hintereinander als Base64-Teile nach assets/stimme.
Aufruf: python3 -I tools/stimmen.py <Modellordner> <ort-wasm-simd-threaded.wasm> <Ziel>"""
import sys, os, json, hashlib, base64
q, motor, z = sys.argv[1:4]; os.makedirs(z, exist_ok=True); T = 23000001; A = b''; plan = []
for n, f in [('motor', motor), ('dauer', 'duration_predictor.int8.onnx'), ('text', 'text_encoder.int8.onnx'), ('klang', 'vector_estimator.int8.onnx'), ('welle', 'vocoder.int8.onnx'), ('zeichen', 'unicode_indexer.bin'), ('stile', 'voice.bin')]:
    b = open(os.path.join(q, f), 'rb').read(); A += b; plan.append([n, len(b)])
teile = []
for i in range(0, len(A), T):
    d = f'teil{i // T}.json'; open(os.path.join(z, d), 'w').write('"' + base64.b64encode(A[i:i + T]).decode() + '"'); teile.append(d)
json.dump({'v': hashlib.sha256(A).hexdigest()[:8], 'summe': len(A), 'd': plan, 't': teile}, open(os.path.join(z, 'plan.json'), 'w')); print(len(teile), 'Teile', len(A))
