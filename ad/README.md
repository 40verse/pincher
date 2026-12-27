# The Pincher ad

![CRABHIVE makes a blood offering with PINCHER, a claw for its C. An SVG vectorizer.](still.jpg)

Fifty-one and a half seconds, tall and wide. One Blood program draws every frame and makes every sound except the voice, which it mixes in. Pincher traced the claw, the lettering, the license page and all the pictures first, so the shapes on screen are its own drawings. The crab at the end is the exception: its 48 tiles come straight from the logo.

```sh
sh make.sh art      # draw the artwork, then trace it with Pincher
sh make.sh build    # build the renderer
sh make.sh pour     # work out the splash
sh make.sh sound    # write the soundtrack, whole and in parts
sh make.sh tall     # 1080x1920. Also: wide, loop, still
```

It needs Pincher built in `../bin`, Blood 0.0.23, Node 22.2 or later, ffmpeg, and `FONT` set to a copy of `SourceCodePro-Regular.ttf`. The splash takes about 20 minutes on 12 threads, 5.2 GB of memory and 4.7 GB of space. A full cut then takes about 75 minutes, and 19 GB of space while it runs. Each cut works in a new folder of its own inside `FRAMES` and clears only that one away, so you can point `FRAMES` anywhere and make two cuts at once. For a quick look, `FINE=32 sh make.sh pour` gives a coarser splash in a few minutes, and `MANY=8` a grainy picture.

The finished ad stars a portrait that is not in this repo. Set `PORTRAIT` to a picture of your own, about two parts wide to three high. Without it, the poster from the test pictures takes its place. `FROM` and `TO` pick the colour that changes in the recolor scene. The camera goes in on our portrait's eye, so for another picture set `EYE`, `IRIS`, `CHEEK` and `PARTS` in `show.blood`, and the same parts in `paint.mjs`.

## The voice

The finished ad is read by Kokoro, a free voice model that runs on your own computer, and its takes are not in the repo either. To use your own voice, record nine takes, name them `1` to `9`, and set `VOICE` to their folder. A phone in a quiet room is fine, and so is any format ffmpeg reads.

```sh
VOICE=my-takes sh make.sh sound
```

| Take | Line | Starts at | Room |
|---|---|---|---|
| 1 | I built a world-class vectorizer in Blood. | 2.55 s | 3.5 s |
| 2 | CRABHIVE makes a blood offering with Pincher. An SVG vectorizer. | 6.05 s | 5.5 s |
| 3 | CRABHIVE's vectorizer was built to turn any generated image into SVG. Fast. | 11.55 s | 6.5 s |
| 4 | Now let's vectorize this. | 18.05 s | 5.0 s |
| 5 | Let's recolor it. | 23.05 s | 5.5 s |
| 6 | Now I'm signing it in Blood. | 28.60 s | 6.8 s |
| 7 | Pincher is thirty-one times faster than my original implementation. | 35.48 s | 4.3 s |
| 8 | It can transform any image into SVG in milliseconds. | 39.80 s | 6.8 s |
| 9 | Now available in open source. | 46.60 s | 2.4 s |

The scenes are timed to an unhurried reading. In take 2, "Pincher" should come 2.2 seconds in, where the name lands. The marks are at the top of `voice.blood`, and the moments the words land on screen are at the top of `show.blood`.

`voice.blood` puts each take at its mark, trims the silence before the first word, makes all nine equally loud, and turns the music down while someone speaks. It tells you when a take runs into the next one.

## How it draws

There is no game engine and no graphics card involved. After the opening, each frame is the average of 32 quick pictures of the scene, and each one moves the camera, the light and the clock a hair. Averaged together, those small moves become soft shadows, depth of field, motion blur and clean edges.

| File | What it does |
|---|---|
| `shape.blood` | reads Pincher's drawings and the alphabet |
| `raster.blood` | draws cut-out shapes with thickness and bevels |
| `film.blood` | light, shadow, shine and film grain |
| `bead.blood` | the falling drop: how its tail snaps back, and how it rings |
| `pour.blood` | the splash, worked out as a liquid |
| `gloss.blood` | the opening's camera, lamps and light through blood |
| `ink.blood` | the wet signature |
| `pool.blood` | blood on a wall: splats that flow together, and drops that set into the crab |
| `show.blood` | the scenes, second by second |
| `sound.blood` | drums, claws, metal, a pen and a room |
| `voice.blood` | places the voice, and moves the music out of its way |
| `art.mjs` | draws the original artwork and lettering, before tracing |
| `recolor.mjs` | moves one family of colours in an SVG to another |

## The drop

The opening is a liquid simulation, photographed.

`bead.blood` lets the drop go with a tail. Surface tension pulls the tail in, and the drop rings like a bell until it lands, by the equations Lord Rayleigh published in 1879. `pour.blood` takes over at the landing. It divides the scene into cells, 64 to the width of the drop, and moves the liquid through them with a lattice Boltzmann method that follows the free surface. The crown's wall, its rim, the fingers and the beads that break off all come out of speed, weight, thickness and surface tension. The method is from published papers by Körner, Thürey and others, and the code is our own.

`gloss.blood` follows light into the liquid and out again. A ray bends at the surface, or bounces off it, and loses its green and blue almost at once on the way through. Blood is cloudy, so most of its colour comes from light that turned round just under the skin. Only the thin rim of the crown lets a little light through. The studio is one glowing sheet behind the splash and three lamps behind white cloth: one overhead, one on each side. Every white shape on the blood is one of those lamps.

The numbers are at the top of `pour.blood` in `SPLASH`. A smaller `weak` gives a smoother crown, a larger one more spray.

## The blood

Every drop on a wall is a soft field that says how far away its edge is. The fields add up, so two drops that touch pull into one. In the last scene each of 48 drops turns from a splat into one tile of the CRABHIVE crab, and the fields sharpen until thin gaps open between the tiles.

## The zoom and the recolor

The portrait first appears as the PNG it is, 613 by 896 pixels, and the camera goes in on the eye until its real pixels show. The claw bites, and what is underneath is Pincher's drawing of that same file:

```sh
pincher portrait.png -o portrait-crisp.svg --crisp -c 48
```

That is 6,272 shapes in 48 flat colours, made straight from the PNG in 1.6 seconds. Nothing was touched up. The camera then goes closer than it did on the PNG. `paint.mjs` paints the eye again from the same SVG at each distance, because the renderer works with painted pictures and an SVG can be painted at any size.

The red one is the same SVG with its orange fills changed. No outline moves and no point is added: 9,136 of 12,545 colour values change. The green of the eye is not in the orange family, so it stays. Compared pixel by pixel before and after, no green pixel changes at all.

```sh
node recolor.mjs in.svg out.svg '#f87911' '#a90c17'
```

It is a small script for the ad, not a part of the `pincher` command. It wants both colours as `#` and six digits, and checks them before it writes anything. Black, white and greys change only where they match exactly.

The finished film was made on 26 December 2026, when `--crisp` still gave some shapes a blend. The outlines are the same today, and the colours are now flat.

## The numbers on screen

The race and the 31× come from the valley picture in [bench/results.md](../bench/results.md): 3,819 ms for the tracer inside CRABHIVE, 123 ms for Pincher on 12 threads, 591 ms on one. The race plays in real time, with one finished copy every 0.123 seconds. Each side shows its own drawing. CRABHIVE's tracer is not public, so its drawing from the race is kept here as `valley-crabhive.jpg`.

The times on the four pictures are Pincher on 12 threads: 33.1 ms for the badge, 44.0 ms for the ink and 46.7 ms for the glow, all from the same results. The portrait took 60.7 ms, the median of 20 runs on the same machine, measured the same way but outside the published set. Those four are ordinary traces, not `--crisp` ones.

Every time here comes from one machine, a Ryzen 9 5950X with 12 threads.

The ad is presented by CRABHIVE. It is not affiliated with Blood or Anomaly.

"Pincher" is the name of the tool, written by hand as a vector path. It is nobody's signature.

The crab is the logo of [CRABHIVE](https://crabhive.com). The license covers the code that draws it, not the logo.
