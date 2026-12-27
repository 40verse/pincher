---
name: pincher
description: Turn a picture (PNG, JPEG or WebP) into an SVG with the pincher command. Use when someone asks to vectorize, trace or convert an image to SVG, wants a logo or drawing that stays sharp at any size, or wants to change one colour of a picture.
---

# Pincher

`pincher` turns a picture into one plain SVG, in about a tenth of a second for most pictures. It runs on this machine and sends nothing anywhere.

## If the command is missing

It needs Linux, a Mac with Apple silicon on macOS 15 or later, or Windows with WSL, plus `git`, `curl` and Clang 16 or newer.

```sh
git clone https://github.com/40verse/pincher && cd pincher && sh install.sh
```

The command lands in `~/.local/bin`. If `clang` is missing, ask the person before you install it: `sudo apt install clang lld`.

## Pick the command by the picture

| Picture | Command |
|---|---|
| Photo or painting | `pincher in.jpg -o out.svg` |
| Logo, icon or flat drawing | `pincher in.png -o out.svg --crisp -c 8` |
| Detailed drawing someone will zoom into | `pincher in.png -o out.svg --crisp -c 48` |
| The file must be small | `pincher in.jpg -o out.svg -c 16 --speck 80 --keep 30` |

- `-c` is the number of colours, from 1 to 256. Fewer looks more like a poster.
- `--speck 80 --keep 30` melts small spots into their neighbours. Use the two together: `--speck` alone barely helps on a grainy picture.
- `--crisp` gives clean outlines and flat colours, never more of them than `-c` says. It drops grain and soft shading, and takes a second or two. Leave it off for photos.
- See-through parts of a PNG or WebP stay see-through.
- One picture at a time. The SVG needs a name of its own: Pincher refuses to write over the picture it was given.

## Check the result

The last line says what was made, for example `out.svg: 1082 shapes, 24 colours, 621 kB`. If it fails, it prints one line starting with `pincher:` and exits with 1.

- Look at the SVG next to the original before you call it done.
- Tell the person the file size. For a web page, stay under about 500 kB. If it is bigger, use the small recipe.
- If the picture is already an SVG, don't trace it.

## Change a colour

Every shape has a plain hex colour, so a flat colour can be replaced as text. To move a whole family of shades, use the script in the repo (it needs Node):

```sh
node ad/recolor.mjs in.svg out.svg '#f87911' '#a90c17'
```

The first colour is the one to change, the second is what it becomes, both as `#` and six digits. Other colours stay as they are. Black, white and greys change only where they match exactly.

## When to use something else

- Pure black and white line art: Potrace is faster, closer and makes smaller files.
- A photo that only has to look like a photo: keep the JPEG or WebP. It will be smaller.
