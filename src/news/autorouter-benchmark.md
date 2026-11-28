---
title: "Benchmarking the autorouter against PCBWorld"
description: "We ran typeCAD's autorouter through PCBWorld's public test boards and let KiCad's own DRC score the results: 639 of 640 synthetic boards route clean."
date: 2026-11-21
published: true
---

A router that grades its own work will always pass. So we stopped letting ours do that. We pointed typeCAD's autorouter at [PCBWorld](https://github.com/LGAI-Research/PCBWorld), a public PCB-routing benchmark from LG AI Research ([arXiv:2607.05915](https://arxiv.org/abs/2607.05915)), and let KiCad decide what counts as a routed board.

## Why a benchmark

Our routing tests were boards we wrote, checked by a DRC we also wrote. Both have the same blind spots as the person who wrote them. PCBWorld gives us boards we didn't design, at sizes and rule sets we wouldn't have picked, and a scoring method that isn't ours.

## How a board gets scored

The bench lives in the repo under `@typecad/pcb/bench/pcbworld/`. For each board it:

1. Reads the original `.kicad_pcb`: footprints, pads, nets, outline, rules.
2. Rebuilds it in typeCAD through the public API only — `Component`, `pcb.named(net).net(...)`, `pcb.route()` — the same calls you'd write.
3. Checks that every pad landed where it started, on the same copper and net. If not, the board is thrown out as a bench bug, not counted as a router failure.
4. Strips the copper from the *original* board and splices in the router's tracks and vias, so the outline, footprints and rules stay exactly PCBWorld's.
5. Runs `kicad-cli pcb drc` on the result.

The headline number is PCBWorld's **clean pass**: fully connected *and* zero error-level DRC violations. Close doesn't count.

## The results

All numbers are from `kicad-cli`, on PCBWorld's own generated test splits:

| Set | Boards | Clean pass | DRC errors |
| --- | ---: | ---: | ---: |
| D2-A (2-layer, 4–6 nets) | 128 | 128 | 0 |
| D1, grid 10 | 128 | 127 | 0 |
| D1, grid 100 | 128 | 128 | 0 |
| D1, grid 500 | 128 | 128 | 0 |
| Bundled test fixtures | 24 | 23 | 0 |

The router is deterministic, so one run per board is the whole story. PCBWorld's best-of-5 protocol gives the same number.

