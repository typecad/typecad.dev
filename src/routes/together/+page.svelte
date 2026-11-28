<script lang="ts">
	import CodeBlock from '$lib/components/docs/code-block.svelte';
</script>

<svelte:head>
	<title>PCB and HAL together — typeCAD</title>
	<meta
		name="description"
		content="Keep your board and firmware in one repo. Export a hardware contract from typeCAD/pcb so typeCAD/hal knows which pins and peripherals you've wired."
	/>
</svelte:head>

<article class="mx-auto w-full max-w-3xl space-y-10 px-6 py-10 sm:py-14">
	<header>
		<h1 class="text-4xl font-bold tracking-tight">🔗 PCB and HAL together</h1>
		<p class="mt-4 text-lg leading-relaxed text-muted-foreground">
			Design your board with typeCAD/pcb and write its firmware with typeCAD/hal. Both are
			TypeScript projects. Keep them in the same repo so a wiring change and the firmware
			that goes with it can land in the same commit.
		</p>
	</header>

	<section class="space-y-3">
		<h2 class="text-2xl font-bold tracking-tight">🔢 The board tells HAL what's wired</h2>
		<ol class="list-decimal space-y-2 pl-6 leading-relaxed">
			<li>
				<strong>Export from PCB.</strong> Run <code>pcb.contract()</code> to write a
				<code>.contract.json</code> with the MCU, wired pins, connected parts, and available buses.
			</li>
			<li>
				<strong>Use it in HAL.</strong> Set <code>soc</code> and <code>contract</code> in
				<code>typecad-hal.config.ts</code>. HAL generates the board module your firmware imports.
			</li>
		</ol>
		<p class="leading-relaxed">
			<a href="/pcb/docs/pcb" class="font-bold text-primary underline">PCB export reference</a>
			<span aria-hidden="true"> · </span>
			<a href="/hal/docs/contracts" class="font-bold text-primary underline">HAL contract setup</a>
		</p>
	</section>

	<section class="space-y-3">
		<h2 class="text-2xl font-bold tracking-tight">📦 Set up both in one repo</h2>
		<p class="leading-relaxed">
			Run the PCB project wizard and opt into HAL and git when it asks. It sets up the board
			project in <code>hw/</code> and the firmware project in <code>fw/</code>, each with its own
			npm dependencies, under one git repo.
		</p>
		<CodeBlock code="npx @typecad/pcb create" label="terminal" />
		<p class="leading-relaxed">
			The wizard gives you both projects. Once you've wired up your board, export the contract
			from <code>hw/</code> and point <code>fw/</code> at it using the HAL setup above.
		</p>
	</section>

	<p class="border-t-2 border-foreground pt-5 text-sm leading-relaxed text-muted-foreground">
		If you hit a snag exporting or using a contract, open an issue on
		<a href="https://github.com/typecad/pcb/issues" class="font-bold text-primary underline">typeCAD/pcb</a>
		or <a href="https://github.com/typecad/hal/issues" class="font-bold text-primary underline">typeCAD/hal</a>.
	</p>
</article>
