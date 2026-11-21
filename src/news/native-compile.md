---
title: "Build a typeCAD/hal program for your desktop"
description: "The native target compiles the same TypeScript to a Windows, Linux, or macOS executable with g++ or clang++. It's for logic and UI work before the board shows up, and it doesn't pretend to be hardware."
date: 2026-11-20
published: true
---

Most of a firmware program isn't hardware. It's parsing, averaging, state machines, and screens. You can check all of that on your desktop. The `native` target compiles your typeCAD/hal TypeScript to a plain C++ executable with g++ or clang++. There's no Zephyr, no board, and no flashing. You save, compile, and run it in a few seconds.

It's the same transpiler that builds your firmware, so the C++ you're testing is close to what the board will run. It's not a simulator, though. There are no pins behind the pin classes, and some of the HAL isn't wired up at all. The limits are listed below.

## What you need

- **Node.js 22.11 or later.** `node --version` to check.
- **A C++ compiler: g++ or clang++** on your `PATH`. We build with C++17 by default.
  - **Linux:** `sudo apt install build-essential`, or your distro's equivalent.
  - **macOS:** the Xcode command-line tools (`xcode-select --install`).
  - **Windows:** install [MSYS2](https://www.msys2.org/), then run `pacman -S mingw-w64-ucrt-x86_64-gcc` in the **UCRT64** shell. We look in `C:\msys64\ucrt64\bin` and `C:\msys64\mingw64\bin` even if they aren't on your `PATH`, but adding `ucrt64\bin` to `PATH` makes things simpler.
- **SDL2, only if you mount a UI.** It's the window your screens draw into.
  - **Linux:** `sudo apt install libsdl2-dev`
  - **macOS:** `brew install sdl2`
  - **Windows (UCRT64 shell):** `pacman -S mingw-w64-ucrt-x86_64-SDL2`

You don't need the Zephyr SDK, a probe, or a serial port. `create` skips the Zephyr check entirely for native projects.

## 1. Create the project

```sh
npx @typecad/hal create my-project --board native
```

You can also run `npx @typecad/hal create` without `--board` and pick **native** from the board list. Use `--board native` if you don't have Zephyr installed. The board list is built from your Zephyr tree.

`create` asks whether you want a console app or a GUI app. Pass `--app console` or `--app gui` to skip the question. Console is the default, and it's what the rest of this post uses. GUI gives you an SDL window instead, covered under "Screens in a window" below.

`create` installs dependencies and gives you a smaller project than a board would:

- `typecad-hal.config.ts` with `framework: '@typecad/framework-native'` and `native: { app: 'console' }`
- `src/main.ts`, a starter that prints a Fibonacci number in green
- `package.json` with `build`, `compile`, `dev`, `clean`, and `lint` scripts

There's no `tests/`, no `sim/`, and no `upload` script. Those all need a board.

## 2. Print to the console

Native programs don't get `console.log`, same as boards. They get `UART0`, and on the desktop `UART0` is the terminal:

```ts
import { UART0 } from '@typecad/hal';

UART0.writeLine("hello from native");
UART0.writeLine("2 + 2 = " + (2 + 2));
UART0.write(42);                          // no newline
```

These are the same calls you'd make on a board's serial port, so code that logs through `UART0` builds for both. Each write is flushed right away, so output shows up line by line even through a pipe.

ANSI escape codes pass straight through, so you can color things:

```ts
const GREEN = "\x1b[32m";
const RESET = "\x1b[0m";
UART0.writeLine(GREEN + "ok" + RESET);
```

On Windows the first write turns on escape processing for the console, so colors work in the classic console window as well as Windows Terminal.

Reading works too. `available()`, `peek()`, and `read()` never block, and `read()` returns −1 when nothing's been typed. The first read starts a background thread that buffers stdin. A program that only writes never starts it. There's no `readLine()` yet, and `String.fromCharCode()` doesn't lower, so compare byte values rather than building strings from input.

## 3. Write some code

Here's a slightly bigger program:

```ts
import { UART0 } from '@typecad/hal';

class Averager {
  private samples: number[] = [];

  add(v: number): void {
    this.samples.push(v);
    if (this.samples.length > 4) this.samples.shift();
  }

  mean(): number {
    let sum = 0;
    for (const s of this.samples) sum += s;
    return sum / this.samples.length;
  }
}

const avg = new Averager();
for (const r of [21.5, 22.0, 22.75, 23.1, 24.0]) avg.add(r);

UART0.writeLine("mean of last 4: " + avg.mean().toFixed(2));
UART0.writeLine("big: " + (4000000000 * 3));
UART0.writeLine("second: " + "pump,valve,fan".split(",")[1].toUpperCase());
```

## 4. Compile and run

```sh
npm run compile
```

The executable lands in `.build/` under the output directory. `outDir` is resolved relative to your entry file, not the project root. With the default config, that's `src/out/.build/main.exe` on Windows and `src/out/.build/main.out` on Linux and macOS. The file is named after your entry file.

```
mean of last 4: 22.96
big: 12000000000
second: VALVE
```

On Windows, a console app prints straight into PowerShell or cmd. A GUI app (`native.app: 'gui'`) is linked with `-mwindows` so no console window opens behind your SDL window, which also means its output goes nowhere. Linux and macOS build the same executable either way.

`npm run dev` re-transpiles on every save, but it doesn't compile. Use it for type errors, then run `compile` when you want an executable.

## Numbers are 64-bit here

`number` becomes `long long` (or `double` when it has a fractional part) on native, so `4000000000 * 3` comes out right. On Zephyr, integers are `int`, widened only where the transpiler can see a value overflowing. Native is a good place to check your math, but it's not proof your firmware won't overflow, so keep that in mind.

Arrays become `std::vector` and strings become `std::string`, so there are no fixed-size buffers to run out of either. Again, that's more forgiving than the board.

## Screens in a window

This is the main reason to use native. Mount a UI, set the display driver to `sdl`, and your `.ui` file renders in a desktop window using the same C++ UI runtime that the ESP32 build runs:

```ts
const config = {
  entry: './src/app.ui',
  framework: '@typecad/framework-native',
  output: { outDir: './out' },
  display: {
    driver: 'sdl',
    width: 320,
    height: 240,
    touch: { library: 'sdl' },
  },
};

export default config;
```

`create --app gui` sets this up for you: `native.app: 'gui'`, a `display` block, `@typecad/ui` in `package.json`, and a starter panel. To turn a console project into a GUI one, set `native.app` to `'gui'`, add the `display` block, and run `npm i @typecad/ui`. The mouse acts as the touch input. When the on-screen keyboard is up, typing on your real keyboard fills it in, and the scroll wheel scrolls whatever container is under the cursor. The SDL link libraries are added for you on each platform, so the same config works on Windows and Linux.

The SDL touch block doesn't need a `calibration`. We map window coordinates back to panel pixels ourselves, and the window can be resized or made fullscreen without throwing that off. There are a couple of fiddly bits:

- **Static or dynamic, both link.** Windows links static by default, which gives you one self-contained executable. Set `native: { staticLink: false }` for a smaller one that needs `SDL2.dll` at run time. MSYS2 has it in `ucrt64\bin`, so it works on your machine. Copy the DLL next to the executable if you're sending it to someone else.
- **A color window isn't your panel.** Colors are 24-bit, and there's no SPI bandwidth or refresh limit to slow things down. A screen that feels fine here can still be slow on an ILI9341. Check frame times on the board with [tracing](/hal/docs/tracing).

### Small panels

If the board has a mono OLED, a grayscale OLED, or e-ink, set the window up the same way and you'll see what the panel will show:

```ts
display: {
  driver: 'sdl',
  width: 128,
  height: 64,
  colorFormat: 'mono',      // or 'gray8'; add displayClass: 'eink' for e-ink
  scale: 4,                 // open the window at 4x; the panel is still 128x64
  keys: { Space: 4 },       // Space is a button on pin 4
},
```

Colors flatten the same way they do on the board. Mono is white on black, gray shows the 16 levels a 4-bit panel has, and e-ink refreshes at most every 2 seconds with a short flash. The real flash takes 1 to 4 seconds, so this is the cue, not the timing.

`keys` maps keyboard keys to pins. A held key reads LOW, like a button on a pulled-up input, so `ui.watchPin(pin, …)` and `screen.<id>.onPress(pin)` work. Key names are SDL's (`Space`, `Return`, `Up`, `A`).

The `native_demo` project uses most of the UI system, so it's worth building once. It isn't in the public [hal repo](https://github.com/typecad/hal) yet.

## The `native` config block

All of these fields are optional:

| Field | Default | What it does |
| --- | --- | --- |
| `app` | `gui` when unset; `create` writes it | `console` or `gui`. On Windows, `gui` adds `-mwindows` |
| `compiler` | auto (`g++`, then `clang++`) | Use a specific compiler, e.g. `clang++` or `g++-12` |
| `cxxStandard` | `c++17` | Passed as `-std=` |
| `warnings` | `basic` (`-Wall`) | `none`, `basic`, `all`, `extra`, or `error` (`-Werror`) |
| `includePaths` | none | Extra `-I` directories |
| `libraryPaths` | none | Extra `-L` directories |
| `libraries` | none | Extra `-l` libraries, without the `lib` prefix |
| `staticLink` | `true` on Windows, `false` elsewhere | Adds `-static` |

Optimization is always `-O2`, and there's no setting to change it.

## What doesn't work

Native compiles the language, not the hardware. In no particular order:

- **`Time.sleep` blocks the thread it's called on.** `Time` and `Thread` work, and a `Thread` is a real OS thread. Call `Time.sleep` from a `Thread`, not from top-level code with a UI mounted, or the window stops responding while it sleeps. Start threads from a named instance (`const worker = new Thread(0, { stackKb: 2 }); worker.start(...)`). The inline `new Thread(...).start(...)` form doesn't lower on native yet.
- **No `console`, `setTimeout`, or `setInterval`.** The project's type settings don't include them, so type-checking rejects them before anything is transpiled. Use `UART0` for output.
- **The pin classes compile, but there's no hardware behind them.** `new GPIO(4, GPIO.INPUT).get()` builds and doesn't read anything. Don't test pin logic here. `display.keys` only feeds the UI's `ui.watchPin` and `onPress`/`onRelease` pin bindings.
- **No radios, buses, or sensors.** WiFi, BLE, MQTT, HTTP, I²C, SPI, and any UART other than `UART0` are for boards. Check the code that talks to them on the board.
- **Native projects from an earlier alpha need one tsconfig line to use `UART0`.** Native now generates a board module at `.typecad-hal/board.ts`. Add `"paths": { "@typecad/hal": ["./.typecad-hal/board.ts"] }` to `compilerOptions`.
- **No `typecad-hal test`, `simulate`, `upload`, or `trace`.** Those all need a serial port or a board. A native project's only test is whether the executable runs.
- **It's more forgiving than the board.** 64-bit numbers, a heap, `std::vector`, and plenty of stack. Code that runs here can still overflow, run out of memory, or blow the stack on a microcontroller.
- **We build and run native mostly on Windows with MSYS2.** Linux and macOS use the same compiler flags, but we haven't tested them as much. If something doesn't build, tell us.

## When to use it

Use native when the board hasn't arrived, when you're working on a screen layout, or when a parser or state machine needs a fast loop. When the code touches a pin, a bus, or a clock, move it to the board.

If you have questions or find something that doesn't build on your platform, open an issue on [github.com/typecad/hal](https://github.com/typecad/hal/issues).
