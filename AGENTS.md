# Pincher, for agents

**To use Pincher** (turn a picture into an SVG), read [skills/pincher/SKILL.md](skills/pincher/SKILL.md). To install it, run `sh install.sh`.

**To change Pincher,** read on.

## Set up

Pincher is written in Blood and pinned to one exact version, named in `package.blood`. `sh install.sh` gets that version and builds. After that:

```sh
blood=~/.blood/toolchains/v0.0.23/blood
$blood check && $blood lint && $blood test
$blood build pincher.main -o bin/pincher
```

Blood is new, so what you remember about it may be wrong. Its own guide for agents came with the install: `~/.blood/toolchains/v0.0.23/share/skill/SKILL.md`.

## Where things are

| File | What it does |
|---|---|
| `src/main.blood` | the command and its options |
| `src/pincher.blood` | the five steps, in order |
| `src/see.blood`, `sort.blood`, `clean.blood`, `pinch.blood`, `draw.blood` | one step each |
| `src/crisp.blood` | what `--crisp` adds |
| `src/pincher_tests.blood` | the tests |
| `bench/` | the race against other tools, and the checks: `seams.mjs` for gaps, `alpha.mjs` for see-through outlines, `cli.sh` for the command. `real/` holds CRABHIVE's logo and a portrait, which are not under the MIT license |
| `ad/` | the ad, a separate Blood program |

## Rules

- The same picture gives the same bytes, on any number of threads.
- Neighbours share one edge. Run `node bench/seams.mjs --opaque out.svg` after any change to shapes: it must say `0 loose` and cover 100%. Leave out `--opaque` only for a picture with see-through pixels.
- What is see-through stays see-through. Run `node bench/alpha.mjs picture.rgba out.svg` on the pictures in `bench/pictures/clear` too. It needs `npm install` in `bench`.
- A new rule comes with a test that fails without it.
- Never edit `bench/results.md` or a number in the README by hand. Run `sh bench/run.sh` and copy what it says, losses included.
