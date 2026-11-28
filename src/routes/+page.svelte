<script lang="ts">
	import { ArrowRight } from '@lucide/svelte';
	import { buttonVariants } from '$lib/components/ui/button';

	const HALVES = [
		{
			href: '/pcb',
			theme: 'theme-pcb',
			name: 'typeCAD/pcb',
			tag: 'hardware',
			pitch: 'Design circuit boards in TypeScript.',
			points: [
				'Code instead of clicking and dragging in a GUI',
				'git for meaningful version control and CI/CD',
				'npm to install, update, and publish designs'
			],
			cta: 'Build a board',
			ctaHref: '/pcb/docs/getting-started'
		},
		{
			href: '/hal',
			theme: 'theme-hal',
			name: 'typeCAD/hal',
			tag: 'firmware',
			pitch: 'Write Zephyr in TypeScript.',
			points: [
				'Every pin, bus, and part as a TypeScript object',
				'Transpiles to clean C++ that runs on the board',
				'Tests execute on real hardware from one command'
			],
			cta: 'Write firmware',
			ctaHref: '/hal/docs/getting-started'
		}
	];
</script>

<div class="relative flex flex-1 flex-col md:flex-row">
	<!-- nav sits above both halves: a row at the top on mobile, pinned to the
	     top-right (over the hal half) on desktop so it never lands mid-page -->
	<nav
		class="relative z-20 flex justify-center gap-1 px-6 pt-4 text-sm font-medium md:absolute md:right-6 md:top-4 md:justify-end md:px-0 md:pt-0">
		<a
			href="/pcb"
			class="border-2 border-transparent px-3 py-1.5 transition-colors hover:border-foreground">
			pcb
		</a>
		<a
			href="/hal"
			class="border-2 border-transparent px-3 py-1.5 transition-colors hover:border-foreground">
			hal
		</a>
		<a
			href="/news"
			class="border-2 border-transparent px-3 py-1.5 transition-colors hover:border-foreground">
			news
		</a>
		<a
			href="https://github.com/typecad"
			target="_blank"
			rel="noreferrer"
			class="border-2 border-transparent px-3 py-1.5 transition-colors hover:border-foreground">
			github
		</a>
	</nav>

	{#each HALVES as half (half.href)}
		<div
			class="{half.theme} product-half group relative isolate flex flex-1 flex-col bg-background px-6 pb-16 pt-4 text-foreground text-center transition-[flex-grow] duration-200 md:min-h-[calc(100vh-5rem)] md:hover:grow-[1.1]">
			<!-- stretched link: the whole half is clickable -->
			<a href={half.href} aria-label={half.name} class="absolute inset-0 z-10"></a>

			<div class="relative mt-10 flex flex-1 flex-col items-center gap-6 md:justify-center">
				<div class="flex flex-col items-center gap-2">
					<span
						class="border-2 border-foreground bg-background px-2 py-0.5 text-xs font-bold uppercase tracking-widest">
						{half.tag}
					</span>
					<h2 class="text-4xl font-bold tracking-tight md:text-5xl">{half.name}</h2>
				</div>

				<p class="max-w-md text-lg text-muted-foreground">{half.pitch}</p>

				<ul class="w-full max-w-md space-y-2 text-left text-sm">
					{#each half.points as point}
						<li class="border-2 border-foreground bg-card px-3 py-2 shadow-sm">
							{point}
						</li>
					{/each}
				</ul>

				<a
					href={half.ctaHref}
					class="{buttonVariants({ variant: 'default', size: 'lg' })} relative z-20 text-base">
					{half.cta}
					<ArrowRight class="size-4 transition-transform group-hover:translate-x-1" />
				</a>
			</div>
		</div>
		{#if half.href === '/pcb'}
			<div class="theme-hal product-join pointer-events-none relative z-10 flex shrink-0 items-center justify-center bg-background py-4 md:w-0 md:py-0">
				<div aria-hidden="true" class="absolute inset-y-0 left-1/2 hidden w-44 -translate-x-1/2 bg-background md:block">
					<div class="seam-ink theme-pcb absolute inset-0 bg-background"></div>
				</div>
				<a
					href="/together"
					class="theme-pcb pointer-events-auto relative shrink-0 border-2 border-transparent bg-background px-2 py-3 text-center text-xs leading-relaxed text-foreground hover:border-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground">
					Design the board.<br />Write its firmware.<br />
					<strong class="inline-flex items-center gap-1">
						<span class="together-label">In one project</span>
						<ArrowRight class="size-3 text-[color:var(--hal-link-red)]" />
					</strong>
				</a>
			</div>
		{/if}
	{/each}
</div>

<style>
	.product-join {
		--hal-link-red: color-mix(in oklch, var(--primary) 60%, white);
	}
	@media (forced-colors: none) {
		.together-label {
			background-image: linear-gradient(90deg in oklab, var(--primary), var(--hal-link-red));
			background-clip: text;
			color: transparent;
		}
	}

	@media (48rem <= width < 64rem) {
		.product-half h2 { font-size: 2rem; }
	}
	@media (min-width: 48rem) {
		.product-half.theme-pcb { padding-right: 6rem; }
		.product-half.theme-hal { padding-left: 6rem; }
		.seam-ink {
			mask-image: url('$lib/assets/seam-lines.svg');
			mask-size: 100% 96px;
			mask-repeat: repeat-y;
		}
	}
</style>
