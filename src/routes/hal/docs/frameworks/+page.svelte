<script lang="ts">
	import ApiCard from '$lib/components/docs/api-card.svelte';
	import Callout from '$lib/components/docs/callout.svelte';
	import CodeBlock from '$lib/components/docs/code-block.svelte';
	import DocsTable from '$lib/components/docs/docs-table.svelte';

	const zephyrConfig = `import type { TypecadConfig } from '@typecad/hal/config';

const config: TypecadConfig = {
  board: 'blackpill_f411ce/stm32f411xe',
  framework: '@typecad/framework-zephyr',
  zephyr: {
    kconfig: { CONFIG_MAIN_STACK_SIZE: '4096' },
    cmakeArgs: ['-DCONFIG_ASSERT=y'],
    probe: 'stlink',            // named probe method — or 'runner' below
    runnerArgs: ['--snr', '000000000'],
  },
};

export default config;`;

	const nativeConfig = `import type { TypecadConfig } from '@typecad/hal/config';

const config: TypecadConfig = {
  framework: '@typecad/framework-native',
  native: {
    app: 'console',             // or 'gui' — see "Console or window" below
    compiler: 'g++',
    cxxStandard: 'c++17',
    includePaths: ['./vendor/include'],
    libraries: ['curl'],        // extra -l libs; SDL2 is added for you
    warnings: 'extra',          // none | basic | all | extra | error
    staticLink: false,          // default true on Windows (a self-contained exe)
  },
};

export default config;`;

	const terminalExample = `import { UART0, Time } from '@typecad/hal';

const GREEN = "\\x1b[32m";
const RESET = "\\x1b[0m";

UART0.writeLine(GREEN + "ready" + RESET);   // stdout

// read() never blocks: -1 means nothing typed yet
let count = 0;
while (count < 3) {
  while (UART0.available() > 0) {
    if (UART0.read() === 10) {             // Enter
      count++;
      UART0.writeLine("line " + count);
    }
  }
  Time.sleep(10);
}`;

	const appKinds = [
		['console', 'Default. Output shows in the terminal that ran it. The starter prints with UART0.'],
		['gui', 'An SDL window for @typecad/ui screens. create adds @typecad/ui, a display block, and a starter panel. Needs SDL2.']
	];

	const compare = [
		['Target', 'Microcontrollers — ESP32, nRF52, RP2040, STM32', 'Your desktop — Windows, macOS, Linux'],
		['Under the hood', 'Zephyr kernel, devicetree, west', 'Plain C++ compiled with g++ / clang++'],
		['number', 'int — widened to long long when values overflow', 'long long'],
		['Timers', 'Thread for background work, Time.sleep for pauses', 'Same: Thread is an OS thread, Time.sleep blocks the calling thread. Bare setTimeout / setInterval are rejected on every target'],
		['Hardware', 'The real thing — pins, buses, radios', 'No hardware — pin classes compile with nothing behind them; UART0 is the terminal; SDL for UI screens'],
		['Best at', 'Shipping firmware', 'Fast logic tests and UI iteration without hardware']
	];

	const zephyrFacts = [
		['Toolchain', 'Installed with npx --package @typecad/framework-zephyr zephyr-installer — selective platforms keep the download small'],
		['Board targets', 'Every variant in your Zephyr tree — see Boards & Targets. Zephyr ≥4.3 <5.0 supported, checked at build time'],
		['Probes', 'Named probe methods per board (stlink, jlink, dfu, uf2, picotool, openocd...) — zephyr.probe picks one; zephyr.runner overrides west\u2019s runner directly'],
		['Kconfig & CMake', 'zephyr.kconfig and zephyr.cmakeArgs feed straight into the west build'],
		['PSRAM', "Top-level psram: 'opi' | 'quad' emits the right Kconfig for boards that have it"],
		['Other config fields', "entry, include / exclude, output ({ outDir, defines, extraFlags }), lint (false skips the ESLint gate), storageKb (declared flash size for contract projects), and the test section — see Testing"]
	];

	const limits = [
		'Real-time radios (WiFi, BLE, MQTT, HTTP) exist only on radio-capable targets',
		'No OTA, USB host, Ethernet, or hardware crypto as HAL operations — rawCpp() is the escape hatch',
		'No C++ exceptions or RTTI — throw compiles to a deliberate halt loop; try/catch is a build error',
		'No C++ standard library containers — TS arrays and strings lower to fixed static buffers'
	];
</script>

<svelte:head>
	<title>Frameworks — typeCAD/hal docs</title>
	<meta
		name="description"
		content="Zephyr for real hardware, native for your desktop — the same TypeScript, two build targets, and the config blocks that drive each."
	/>
</svelte:head>

<h1 class="mt-3 text-4xl font-bold tracking-tight">Frameworks</h1>
<p class="mt-3 leading-relaxed text-muted-foreground">
	A framework is where your program runs. <strong>Zephyr</strong> is the flagship: real boards,
	real hardware, production firmware. <strong>Native</strong> compiles the same TypeScript to a
	desktop binary — no hardware, instant iteration, useful before the board arrives.
</p>

<ApiCard
	name="Zephyr"
	kind="framework"
	purpose="Production firmware on Zephyr RTOS boards. The framework package installs and verifies
		the toolchain, generates out-of-tree boards for contract hardware, and lowers every HAL
		operation to its Zephyr API (gpio_pin_toggle_dt, k_msleep, k_uptime_get, and friends)."
	imports={"framework: '@typecad/framework-zephyr'"}>
	{#snippet example()}
		<CodeBlock code={zephyrConfig} label="typecad-hal.config.ts" />
	{/snippet}
	<DocsTable headers={['What', 'How it works']} rows={zephyrFacts} />
</ApiCard>

<ApiCard
	name="Native"
	kind="framework"
	purpose="A desktop C++ target built into the engine. Same language surface, no hardware layer.
		The UI system renders into an SDL window, in color or as a simulated mono, gray, or e-ink panel,
		and display.keys can stand keyboard keys in for buttons. Other digital reads return low."
	imports={"framework: '@typecad/framework-native'"}>
	{#snippet example()}
		<CodeBlock code={nativeConfig} label="typecad-hal.config.ts" />
	{/snippet}
	<h3 class="mt-6 text-sm font-bold uppercase tracking-widest">Console or window</h3>
	<p class="mt-2 text-sm leading-relaxed text-muted-foreground">
		<code>native.app</code> picks what kind of program you get. Pick it at create time with
		<code>typecad-hal create my-app --board native --app gui</code>, or change it in the config
		later. Only Windows actually tells the two apart: <code>gui</code> links with
		<code>-mwindows</code>, so no console window opens behind your SDL window, and a
		<code>console</code> app keeps its output in the terminal. Linux and macOS build the same
		executable either way. A config without <code>app</code> links as <code>gui</code>, which is
		what native did before the setting existed.
	</p>
	<div class="mt-3">
		<DocsTable headers={['app', 'What you get']} rows={appKinds} monoCols={[0]} />
	</div>
	<h3 class="mt-6 text-sm font-bold uppercase tracking-widest">UART0 is the terminal</h3>
	<p class="mt-2 text-sm leading-relaxed text-muted-foreground">
		The desktop exports one pre-wired bus: <code>UART0</code>, backed by stdout and stdin. The calls
		are the same ones you'd use on a board, so this code runs on both.
	</p>
	<div class="mt-3">
		<CodeBlock code={terminalExample} label="main.ts" />
	</div>
	<ul class="mt-3 ml-4 list-disc space-y-1 text-sm leading-relaxed text-muted-foreground">
		<li>
			Each <code>write</code> is flushed right away, so output shows up line by line even through a
			pipe.
		</li>
		<li>
			<code>available()</code>, <code>peek()</code>, and <code>read()</code> never block. The first one
			starts a reader thread that fills a buffer sized by <code>rxBufferBytes</code>. When the buffer
			is full it waits rather than dropping bytes. A program that only writes never starts it.
		</li>
		<li>
			At the end of input (a closed pipe, Ctrl+D, or Ctrl+Z then Enter on Windows),
			<code>read()</code> returns −1 from then on.
		</li>
		<li>
			ANSI escape codes pass straight through. On Windows the first write turns on escape processing
			for the console, so colors work in the classic console as well as Windows Terminal.
		</li>
		<li>
			<code>UART0.readLine()</code> waits for the user to press Enter and returns the line as text.
			<code>lineReady()</code> is the non-blocking check. Pass a timeout if the program should end
			when input does, since a closed stdin never delivers another line. See
			<a href="/hal/docs/communication-buses">Communication Buses</a>.
			<code>String.fromCharCode()</code> still doesn't lower, so use <code>readLine()</code> rather
			than building a string from bytes.
		</li>
		<li>
			A <code>gui</code> app on Windows has no console, so writes go nowhere and reads return −1.
		</li>
	</ul>
	<Callout>
		<code>UART0</code> comes from the board module native now generates at
		<code>.typecad-hal/board.ts</code>. New projects map <code>@typecad/hal</code> onto it. A
		native project created earlier needs the same entry in <code>tsconfig.json</code>:
		<code>"paths": {'{'} "@typecad/hal": ["./.typecad-hal/board.ts"] {'}'}</code>.
	</Callout>
</ApiCard>

<h2 id="choosing" class="mt-12 text-2xl font-bold tracking-tight">Choosing</h2>
<div class="mt-4">
	<DocsTable headers={['', 'Zephyr', 'Native']} rows={compare} />
</div>

<Callout label="What hal doesn't do — on any framework">
	<ul class="ml-4 list-disc space-y-1 text-sm leading-relaxed">
		{#each limits as limit}
			<li>{limit}</li>
		{/each}
	</ul>
</Callout>
