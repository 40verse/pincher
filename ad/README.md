# The Pincher ad

![CRABHIVE presents PINCHER, with a claw for its C. An SVG vectorization tool.](still.jpg)

Forty-seven and a half seconds, tall and wide. One Blood program draws every frame and makes every sound except the voice, which it mixes in. Pincher traced the claw, the lettering, the license page and all the pictures first, so the shapes on screen are its own drawings. The crab at the end is the exception: its 48 tiles come straight from the logo.

```sh
sh make.sh art      # draw the artwork, then trace it with Pincher
sh make.sh build    # build the renderer
sh make.sh sound    # write the soundtrack, whole and in parts
sh make.sh tall     # 1080x1920. Also: wide, loop, still
```

It needs Pincher built in `../bin`, Blood 0.0.23, Node 22.2 or later, ffmpeg, and `FONT` set to a copy of `SourceCodePro-Regular.ttf`. A full cut takes about 50 minutes on 12 threads and 18 GB of space while it runs. `MANY=8` gives a quick, grainy look.

The finished ad stars a portrait that is not in this repo. Set `PORTRAIT` to a picture of your own, about two parts wide to three high. Without it, the poster from the test pictures takes its place. `FROM` and `TO` pick the colour that changes in the recolor scene. The camera goes in on our portrait's eye, so for another picture set `EYE`, `IRIS`, `CHEEK` and `PARTS` in `show.blood`, and the same parts in `paint.mjs`.

## The voice

The voice is not in the repo either. To use yours, record nine takes, name them `1` to `9`, and set `VOICE` to their folder. A phone in a quiet room is fine, and so is any format ffmpeg reads.

```sh
VOICE=my-takes sh make.sh sound
```

| Take | Line | Starts at | Room |
|---|---|---|---|
| 1 | I built a world-class vectorizer in Blood. | 1.55 s | 3.5 s |
| 2 | CRABHIVE presents Pincher, an SVG vectorization tool. | 5.05 s | 4.5 s |
| 3 | CRABHIVE's vectorizer was built to turn any generated image into SVG. Fast. | 9.55 s | 6.5 s |
| 4 | Now let's vectorize this. | 16.05 s | 5.0 s |
| 5 | Now recolor it. | 21.05 s | 5.5 s |
| 6 | Now I'm signing it in Blood. | 26.60 s | 6.8 s |
| 7 | Pincher is thirty-one times faster than my original implementation. | 33.48 s | 4.3 s |
| 8 | It can transform any image into SVG in milliseconds. | 37.80 s | 6.8 s |
| 9 | Head over to the repo and check it out. | 44.60 s | 2.9 s |

The scenes are timed to an unhurried reading. The marks are at the top of `voice.blood`, and the moments the words land on screen are at the top of `show.blood`.

`voice.blood` puts each take at its mark, trims the silence before the first word, makes all nine equally loud, and turns the music down while someone speaks. It tells you when a take runs into the next one.

## How it draws

There is no game engine and no graphics card involved. Each frame is the average of 32 quick pictures of the scene, and each one moves the camera, the light and the clock a hair. Averaged together, those small moves become soft shadows, depth of field, motion blur and clean edges.

| File | What it does |
|---|---|
| `shape.blood` | reads Pincher's drawings and the alphabet |
| `raster.blood` | draws cut-out shapes with thickness and bevels |
| `film.blood` | light, shadow, shine and film grain |
| `ink.blood` | the wet signature |
| `pool.blood` | blood on a wall: splats that flow together, and drops that set into the crab |
| `show.blood` | the scenes, second by second |
| `sound.blood` | drums, claws, metal, a pen and a room |
| `voice.blood` | places the voice, and moves the music out of its way |
| `art.mjs` | draws the original artwork and lettering, before tracing |
| `recolor.mjs` | moves one family of colours in an SVG to another |

## The blood

Every drop on the wall is a soft field that says how far away its edge is. The fields add up, so two drops that touch pull into one. The drop that opens the film is a single outline with a tail, shaded as if it were round. In the last scene each of 48 drops turns from a splat into one tile of the CRABHIVE crab, and the fields sharpen until thin gaps open between the tiles.

## The zoom and the recolor

The portrait first appears as the PNG it is, 613 by 896 pixels, and the camera goes in on the eye until its real pixels show. The claw bites, and what is underneath is Pincher's drawing of that same file:

```sh
pincher portrait.png -o portrait-crisp.svg --crisp -c 48
```

That is 6,728 shapes, made straight from the PNG in 1.6 seconds. Nothing was touched up. The camera then goes closer than it did on the PNG. `paint.mjs` paints the eye again from the same SVG at each distance, because the renderer works with painted pictures and an SVG can be painted at any size.

The red one is the same SVG with its orange fills changed. No outline moves and no point is added: 9,477 of 12,545 colour values change. The green of the eye is not in the orange family, so it stays. Compared pixel by pixel before and after, no green pixel moves by more than 4 steps out of 255.

```sh
node recolor.mjs in.svg out.svg '#f87911' '#a90c17'
```

It is a small script for the ad, not a part of the `pincher` command.

## The numbers on screen

The race and the 31× come from the valley picture in [bench/results.md](../bench/results.md): 3,819 ms for the tracer inside CRABHIVE, 123 ms for Pincher on 12 threads, 591 ms on one. The race plays in real time, with one finished copy every 0.123 seconds. Each side shows its own drawing. CRABHIVE's tracer is not public, so its drawing from the race is kept here as `valley-crabhive.jpg`.

The times on the four pictures are Pincher on 12 threads: 33.1 ms for the badge, 44.0 ms for the ink and 46.7 ms for the glow, all from the same results. The portrait took 60.7 ms, the median of 20 runs on the same machine, measured the same way but outside the published set. Those four are ordinary traces, not `--crisp` ones.

Every time here comes from one machine, a Ryzen 9 5950X with 12 threads.

The ad is presented by CRABHIVE. It is not affiliated with Blood or Anomaly.

"Pincher" is the name of the tool, written by hand as a vector path. It is nobody's signature.

The crab is the logo of [CRABHIVE](https://crabhive.com). The license covers the code that draws it, not the logo.
