# python3 vtracer_run.py picture.png out.svg runs preset : prints the milliseconds of each run
import sys, time, vtracer
src, out, runs, preset = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
config = vtracer.Config() if preset == 'default' else vtracer.Config(filter_speckle=1, color_precision=8, layer_difference=4)
data = open(src, 'rb').read()
w, h = (int.from_bytes(data[k:k + 4], 'big') for k in (16, 20))
rgba = open(src[:-4] + '.rgba', 'rb').read()
for _ in range(runs):
    t = time.perf_counter()
    svg = config.convert_pixels(rgba, w, h)
    print((time.perf_counter() - t) * 1000, flush=True)
open(out, 'w').write(svg)
