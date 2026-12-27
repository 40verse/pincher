# Pincher

Turns a picture into an SVG. Fast, with no gaps between the shapes. Written in [Blood](https://github.com/anomalyco/blood).

Presented by CRABHIVE. Not affiliated with Blood or Anomaly.

```sh
pincher photo.jpg -o photo.svg
```

PNG, JPEG or WebP in. One plain SVG out: no scripts, no fonts, no outside links.

<!-- results:start -->
## How fast

<img src="art/badge.svg" width="220" align="right" alt="A red, white and gold badge with a flower, traced by Pincher">

| Milliseconds, lower is better | Pincher, 12 threads | Pincher, 1 thread | vtracer, default | vtracer, finest | CRABHIVE's own |
|---|--:|--:|--:|--:|--:|
| badge: flat logo shapes | **33.1** | 98.1 | 221 | 221 | 2,044 |
| glow: soft light, tiny dots | **46.7** | 203 | 134 | 157 | 2,336 |
| ink: thousands of pen strokes | **44.0** | 220 | 669 | 767 | 2,690 |
| poster: heavy grain, the hardest | **104** | 372 | 5,970 | 6,952 | 3,292 |
| valley: a stand-in for a photo | **123** | 591 | 506 | 14,816 | 3,819 |

Middle time of up to 20 runs, from pixels in memory to finished SVG text. Reading and decoding the picture is not counted for anyone. Pincher and CRABHIVE's tracer were asked for 96 colours. vtracer 1.1.0 ran at its default settings and at its finest.

- **On every core**, Pincher was the fastest on all five pictures: 2.8 to 57 times faster than vtracer's default, and 31 to 61 times faster than the JavaScript tracer inside CRABHIVE that it grew out of.
- **On one core**, which is all vtracer uses, it is mixed. Pincher won on badge, ink and poster. It lost to both vtracer settings on glow, and to the default on valley.

Not all of that is Blood. Much of it is doing the work in a better order, and several pixels at a time.

## How close

Speed bought with a worse picture is not speed. Each SVG was drawn again by a separate program, [resvg](https://github.com/linebender/resvg), and compared with the original. About 2.3 is a difference you can just see.

| Colour error, lower is closer | Pincher | vtracer, default | vtracer, finest | CRABHIVE's own |
|---|--:|--:|--:|--:|
| badge | 0.20 | 0.59 | 0.63 | 0.17 |
| glow | 1.76 | 25.31 | 24.98 | 1.75 |
| ink | 2.29 | 4.98 | 5.02 | 2.27 |
| poster | 9.21 | 10.42 | 9.75 | 9.78 |
| valley | 1.28 | 4.86 | 1.09 | 1.40 |

On glow, vtracer keeps almost none of the soft light, so its time there buys a very different picture. On valley, its finest setting gets closer than Pincher and takes 15 seconds to do it.

## How big

| File size | Pincher | vtracer, default | vtracer, finest | CRABHIVE's own |
|---|--:|--:|--:|--:|
| badge | 13 kB | 15 kB | 14 kB | 965 kB |
| glow | 694 kB | 72 kB | 165 kB | 2.4 MB |
| ink | 1.9 MB | 1.5 MB | 1.9 MB | 12.1 MB |
| poster | 7.0 MB | 1.3 MB | 9.2 MB | 15.1 MB |
| valley | 4.7 MB | 39 kB | 10.3 MB | 8.8 MB |

vtracer's default makes smaller files on every picture except badge. If size matters most, use it.

## Black and white

| 2 colours, whole command | Time | Colour error | File |
|---|--:|--:|--:|
| Potrace 1.16 | **8.1 ms** | **0.39** | **27 kB** |
| Pincher | 42.5 ms | 0.49 | 47 kB |

Potrace wins on all three. Pincher also has to decode a PNG here, while Potrace reads raw pixels, but that does not close the gap.

## Check it yourself

```sh
sh bench/run.sh
```

It draws the test pictures, runs every tool and writes the tables. It needs Node 22.2 or later, and Python 3 with pip. The full numbers, with the fastest and slowest runs, are in [bench/results.md](bench/results.md).

They come from one machine, a Ryzen 9 5950X running Linux under Windows with 12 threads, on 26 December 2026. The pictures were drawn by our own script, so try yours too. CRABHIVE's tracer is not public, so you cannot rerun that column.
<!-- results:end -->

## Build it

Blood is pre-alpha and changes almost daily, so Pincher is pinned to **0.0.23**. You need that version of Blood and Clang.

```sh
mkdir -p bin && blood build pincher.main -o bin/pincher
```

Pincher has only been built and tested on Linux (x86-64) so far.

## Use it

| Option | What it does | Default |
|---|---|--:|
| `-o FILE` | where to write the SVG | the picture's name plus `.svg` |
| `-c N` | how many colours to sort into, 1 to 256 | 64 |
| `--size N` | long side to work at, in pixels | 2000 |
| `--speck N` | melt regions smaller than N pixels | 6 |
| `--keep N` | unless they stand out by N (2.3 is just visible) | 8 |
| `--shapes N` | most shapes to draw | 150000 |
| `--crisp` | flat colours, and one clean line at every edge | off |
| `--time` | say how long each stage took | off |

Fewer colours and a bigger `--speck` give a smaller, more graphic drawing. For a logo, try `-c 8`.

`--crisp` is for drawings, logos and small pictures that you will enlarge. By default Pincher stays close to the picture, soft edges and grain included, and close up those edges show as fine steps. `--crisp` enlarges a small picture up to four times first, gives every soft pixel to the side it belongs to, and smooths the outlines, so you can go right in. It leaves out grain and soft shading, and takes longer: 1.6 seconds for a 613 by 896 portrait. For a photo, leave it off.

## How it works

1. **See.** Shrink the picture to the working size and convert it to a colour space that matches the eye.
2. **Sort.** Find the best N colours once, then give every pixel its nearest. Soft edge pixels go to the side they belong to, so an edge becomes one line and not a stack of slivers.
3. **Clean.** Join touching pixels of one colour into regions. Specks melt into a neighbour unless they stand out, so an eyelash stays.
4. **Pinch.** Neighbours share one edge, held once. It is placed where the soft pixels say it really is, to a tenth of a pixel. A hard-edged staircase becomes the line it stands for.
5. **Write.** Fit each shared edge with lines and cubic curves, always in the same direction, so both neighbours get the very same curve. Fill each region with one colour or a blend, whichever is truly closer.

The work is split the same way however many cores you have, so the same picture gives the same bytes every time.

## What is tested

- **No gaps.** `node bench/seams.mjs drawing.svg` proves that every edge is used once by each neighbour, and that the areas add up to exactly 100% of the picture.
- **Same bytes** on 1, 2 and 12 threads, ten runs each.
- **Bad input.** Cut-off, damaged, empty, one-pixel and 52 megapixel files give a drawing or a clear message, never a crash or a hang.
- **The tests are tested.** `blood test` runs them. Four rules were broken on purpose, one at a time, and each time a test failed.

## What it is not

- Not the smallest files. Rich pictures at 96 colours can run to several megabytes.
- Not the best at pure black and white. Use [Potrace](https://potrace.sourceforge.net).
- Not a magic logo cleaner. It draws what is in the picture, noise included.

## License

MIT.
