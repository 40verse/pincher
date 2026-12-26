# The Pincher ad

![PINCHER, with a claw for its C. Written in Blood. Free. Open source.](still.jpg)

Eighteen seconds, tall and wide. One Blood program draws every frame and makes every sound. Pincher traced the claw, the lettering, the license page and the landscape first, so the shapes on screen are its own drawings.

```sh
sh make.sh art      # draw the artwork, then trace it with Pincher
sh make.sh build    # build the renderer
sh make.sh sound    # write the soundtrack, whole and in parts
sh make.sh tall     # 1080x1920. Also: wide, loop, still
```

It needs Pincher built in `../bin`, Blood 0.0.23, Node 22.2 or later, ffmpeg, and `FONT` set to a copy of `SourceCodePro-Regular.ttf`. A full cut takes about 20 minutes on 12 threads and 7 GB of space while it runs. `MANY=8` gives a quick, grainy look.

## How it draws

There is no game engine and no graphics card involved. Each frame is the average of 32 quick pictures of the scene, and each one moves the camera, the light and the clock a hair. Averaged together, those small moves become soft shadows, depth of field, motion blur and clean edges.

| File | What it does |
|---|---|
| `shape.blood` | reads Pincher's drawings and the alphabet |
| `raster.blood` | draws cut-out shapes with thickness and bevels |
| `film.blood` | light, shadow, shine and film grain |
| `ink.blood` | the wet signature |
| `show.blood` | the scenes, second by second |
| `sound.blood` | drums, claws, metal, a pen and a room |
| `art.mjs` | draws the original artwork and lettering, before tracing |

## The numbers on screen

They come from the valley picture in [bench/results.md](../bench/results.md): 3,819 ms for the tracer inside CRABHIVE, 123 ms for Pincher on 12 threads, 591 ms on one. The race plays in real time, with one finished copy every 0.123 seconds. Each side shows its own drawing. CRABHIVE's tracer is not public, so its drawing from the race is kept here as `valley-crabhive.jpg`.

"Pincher" is the name of the tool, written by hand as a vector path. It is nobody's signature.
