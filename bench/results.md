# Results

On AMD Ryzen 9 5950X 16-Core Processor, 12 threads, Linux 6.18.58.1-microsoft-standard-WSL2.

## badge, 1200x1200, 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 33.1 | 32.0 to 34.5 | 20 | 0.20 | 99.0% | 13 kB | 7 |
| Pincher, one thread | 98.1 | 96.1 to 104 | 20 | 0.20 | 99.0% | 13 kB | 7 |
| vtracer 1.1.0, default | 221 | 214 to 258 | 20 | 0.59 | 98.9% | 15 kB | 6 |
| vtracer 1.1.0, finest | 221 | 214 to 250 | 20 | 0.63 | 98.9% | 14 kB | 6 |
| CRABHIVE (JavaScript) | 2,044 | 1,989 to 2,308 | 20 | 0.17 | 98.9% | 965 kB | 6,317 |

## glow, 1400x1000, 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 46.7 | 45.7 to 48.0 | 20 | 1.76 | 77.0% | 694 kB | 5,215 |
| Pincher, one thread | 203 | 193 to 211 | 20 | 1.76 | 77.0% | 694 kB | 5,215 |
| vtracer 1.1.0, default | 134 | 132 to 159 | 20 | 25.31 | 0.0% | 72 kB | 581 |
| vtracer 1.1.0, finest | 157 | 143 to 162 | 20 | 24.98 | 0.1% | 165 kB | 1,412 |
| CRABHIVE (JavaScript) | 2,336 | 2,308 to 2,583 | 20 | 1.75 | 76.9% | 2.4 MB | 16,307 |

## icon, 512x512, 2026-12-27

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 13.6 | 12.5 to 15.4 | 20 | 0.60 | 97.1% | 60 kB | 601 |
| Pincher, one thread | 26.5 | 22.7 to 36.2 | 20 | 0.60 | 97.1% | 60 kB | 601 |
| vtracer 1.1.0, default | 38.4 | 36.2 to 47.2 | 20 | 1.24 | 94.1% | 41 kB | 90 |
| vtracer 1.1.0, finest | 43.9 | 41.6 to 62.7 | 20 | 1.28 | 94.2% | 54 kB | 171 |
| CRABHIVE (JavaScript) | 287 | 261 to 479 | 20 | 0.51 | 96.8% | 512 kB | 3,563 |

## ink, 1200x900, 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 44.0 | 43.2 to 48.5 | 20 | 2.29 | 85.6% | 1.9 MB | 17,415 |
| Pincher, one thread | 220 | 201 to 225 | 20 | 2.29 | 85.6% | 1.9 MB | 17,415 |
| vtracer 1.1.0, default | 669 | 617 to 695 | 20 | 4.98 | 69.3% | 1.5 MB | 2,615 |
| vtracer 1.1.0, finest | 767 | 717 to 794 | 20 | 5.02 | 69.8% | 1.9 MB | 4,384 |
| CRABHIVE (JavaScript) | 2,690 | 2,555 to 2,759 | 20 | 2.27 | 73.9% | 12.1 MB | 80,786 |

## portrait, 613x896, 2026-12-27

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 77.9 | 72.6 to 86.5 | 20 | 5.19 | 27.3% | 11.6 MB | 138,697 |
| Pincher, one thread | 304 | 293 to 323 | 20 | 5.19 | 27.3% | 11.6 MB | 138,697 |
| vtracer 1.1.0, default | 3,221 | 2,616 to 5,463 | 19 | 9.89 | 13.6% | 2.8 MB | 8,816 |
| vtracer 1.1.0, finest | 4,832 | 3,490 to 5,637 | 14 | 8.82 | 18.9% | 5.0 MB | 21,010 |
| CRABHIVE (JavaScript) | 2,543 | 2,314 to 2,714 | 20 | 5.25 | 27.6% | 21.0 MB | 143,170 |

## poster, 768x1152, 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 104 | 101 to 108 | 20 | 9.21 | 2.9% | 7.0 MB | 65,304 |
| Pincher, one thread | 372 | 344 to 385 | 20 | 9.21 | 2.9% | 7.0 MB | 65,304 |
| vtracer 1.1.0, default | 5,970 | 5,894 to 6,096 | 11 | 10.42 | 1.6% | 1.3 MB | 5,691 |
| vtracer 1.1.0, finest | 6,952 | 6,831 to 7,041 | 9 | 9.75 | 2.4% | 9.2 MB | 38,128 |
| CRABHIVE (JavaScript) | 3,292 | 3,167 to 3,438 | 19 | 9.78 | 2.4% | 15.1 MB | 78,193 |

## stamp, 1200x1200 (whole command), 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, 2 colours | 42.5 | 39.8 to 48.3 | 20 | 0.49 | 98.3% | 47 kB | 53 |
| Potrace 1.16 | 8.1 | 8.0 to 14.5 | 20 | 0.39 | 98.8% | 27 kB | 36 |

## valley, 1600x1067, 2026-12-26

| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |
|---|--:|--:|--:|--:|--:|--:|--:|
| Pincher, all threads | 123 | 117 to 125 | 20 | 1.28 | 90.9% | 4.7 MB | 21,251 |
| Pincher, one thread | 591 | 558 to 606 | 20 | 1.28 | 90.9% | 4.7 MB | 21,251 |
| vtracer 1.1.0, default | 506 | 480 to 581 | 20 | 4.86 | 36.9% | 39 kB | 91 |
| vtracer 1.1.0, finest | 14,816 | 14,697 to 14,832 | 5 | 1.09 | 94.7% | 10.3 MB | 34,741 |
| CRABHIVE (JavaScript) | 3,819 | 3,779 to 4,133 | 16 | 1.40 | 86.6% | 8.8 MB | 28,578 |
