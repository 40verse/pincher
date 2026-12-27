# python3 vtracer_run.py picture.png out.svg runs seconds preset : prints the milliseconds of each run
import sys, time, vtracer
src, out, runs, seconds, preset = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
config = vtracer.Config() if preset == 'default' else vtracer.Config(filter_speckle=1, color_precision=8, layer_difference=4)
data = open(src, 'rb').read()
w, h = (int.from_bytes(data[k:k + 4], 'big') for k in (16, 20))
rgba = open(src[:-4] + '.rgba', 'rb').read()
spent = 0
for n in range(runs):
    if n >= 5 and spent > seconds: break
    t = time.perf_counter()
    svg = config.convert_pixels(rgba, w, h)
    took = time.perf_counter() - t
    spent += took
    print(took * 1000, flush=True)
open(out, 'w').write(svg)
