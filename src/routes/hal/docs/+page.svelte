<script lang="ts">
	import { HAL_DOC_GROUPS } from '$lib/config/hal-docs';
	import { buttonVariants } from '$lib/components/ui/button/index.js';
	import { ArrowRight } from '@lucide/svelte';

</script>

<svelte:head>
	<title>HAL reference — typeCAD/hal docs</title>
	<meta
		name="description"
		content="The hardware abstraction layer: every pin, bus, and built-in feature is an object, and mistakes are caught before the firmware reaches the board."
	/>
</svelte:head>

<h1 class="mt-3 text-4xl font-bold tracking-tight">🧰 Hardware Abstraction Layer (HAL)</h1>
<p class="mt-3 leading-relaxed text-muted-foreground">
	The HAL is the set of TypeScript objects you use to talk to the board — each pin, bus, and built-in
	feature is an object, and the HAL checks that you're using them in ways the hardware actually
	supports. A wrong pin assignment, a missing setup step, or two features fighting over the same pin
	is caught before the firmware reaches the board.
</p>

<p class="mt-6"><a href="/hal/docs/concepts" class="font-bold text-primary underline">Read the HAL concepts guide</a> for directives, pins, timing, and board singletons.</p>

<h2 id="areas" class="mt-10 text-2xl font-bold tracking-tight">Areas</h2>
<p class="mt-2 text-sm text-muted-foreground">
	Every class follows one shape: <strong>construction carries the configuration</strong> (pin
	flags, baud, period, broker URI — all set where the object is created). Units
	are what the hardware talks: nanoseconds for PWM, raw counts for ADC, milliseconds throughout.
</p>
{#each HAL_DOC_GROUPS as group, gi (group.title)}
	<p class="mt-6 text-xs font-bold uppercase tracking-widest text-muted-foreground underline decoration-2 underline-offset-4">
		{group.title}
	</p>
	<div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
		{#each group.areas as a (a.slug)}
			<a
				href="/hal/docs/{a.slug}"
				class="group border-2 border-foreground bg-card p-4 shadow-sm transition-transform hover:-translate-y-0.5">
				<span class="flex items-center gap-1.5 font-bold">
					{a.title}
					<ArrowRight class="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
				</span>
				<span class="mt-1 block text-sm text-muted-foreground">{a.blurb}</span>
			</a>
		{/each}
		{#if gi === 0}
			<a
				href="/hal/examples"
				class="group border-2 border-foreground bg-card p-4 shadow-sm transition-transform hover:-translate-y-0.5">
				<span class="flex items-center gap-1.5 font-bold">
					Examples
					<ArrowRight class="size-4 opacity-0 transition-opacity group-hover:opacity-100" />
				</span>
				<span class="mt-1 block text-sm text-muted-foreground">
					Complete firmware projects — the whole flow end to end
				</span>
			</a>
		{/if}
	</div>
{/each}

<div class="mt-12 border-t-2 border-foreground pt-6">
	<a href="/hal/docs/getting-started" class={buttonVariants({ size: 'lg' })}>
		Get started <ArrowRight class="size-4" />
	</a>
	<p class="mt-6 text-sm text-muted-foreground">
		Something wrong or missing?
		<a
			href="https://github.com/typecad/hal"
			target="_blank"
			rel="noreferrer"
			class="font-bold text-primary underline hover:no-underline">
			Open an issue
		</a>
		— we'd rather hear about it.
	</p>
</div>
