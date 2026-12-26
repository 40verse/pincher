# Pincher

Turns a picture into an SVG. Fast, with no gaps between the shapes. Written in [Blood](https://github.com/anomalyco/blood).

Presented by CRABHIVE. Not affiliated with Blood or Anomaly.

```sh
pincher photo.jpg -o photo.svg
```

PNG, JPEG or WebP in. One plain SVG out: no scripts, no fonts, no outside links.

<!-- results:start -->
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
| `--time` | say how long each stage took | off |

Fewer colours and a bigger `--speck` give a smaller, more graphic drawing. For a logo, try `-c 8`.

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

- Not the smallest files. Rich pictures at 96 colours can run to several megabytes. vtracer is usually smaller.
- Not the best at pure black and white. That is [Potrace](https://potrace.sourceforge.net), and it is not close.
- Not a magic logo cleaner. It draws what is in the picture, noise included.

## License

MIT.
