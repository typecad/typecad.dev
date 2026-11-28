<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { buttonVariants } from '$lib/components/ui/button/index.js';
	import { cn } from '$lib/utils';
	import { fade, fly } from 'svelte/transition';
	import Menu from '@lucide/svelte/icons/menu';
	import X from '@lucide/svelte/icons/x';

	interface DocsArea {
		slug: string;
		title: string;
	}

	interface DocsGroup {
		title: string;
		areas: DocsArea[];
	}

	interface NavExtra {
		slug: string;
		title: string;
		href: string;
	}

	interface Props {
		/** scoped theme class: theme-hal | theme-pcb */
		theme: string;
		/** section root, e.g. /hal/docs */
		root: string;
		/** sidebar heading, e.g. "HAL reference" */
		navTitle: string;
		/** breadcrumb label for the section root, e.g. "hal" */
		rootLabel: string;
		/** sidebar categories, in reading order */
		groups: DocsGroup[];
		/** static links shown under the area list (Examples, ...) */
		extras?: NavExtra[];
		children?: import('svelte').Snippet;
	}

	let { theme, root, navTitle, rootLabel, groups, extras = [], children }: Props = $props();

	// flat reading order — drives the prev/next pager and active-link detection
	const areas = $derived(groups.flatMap((g) => g.areas));

	const pathname = $derived(page.url.pathname.replace(/\/+$/, ''));

	const area = $derived(areas.find((a) => `${root}/${a.slug}` === pathname));
	const index = $derived(area ? areas.indexOf(area) : -1);
	const prev = $derived(index > 0 ? areas[index - 1] : undefined);
	const next = $derived(index >= 0 && index < areas.length - 1 ? areas[index + 1] : undefined);

	// --- mobile nav drawer (the sidebar is desktop-only) ---
	let navOpen = $state(false);
	let navTrigger: HTMLButtonElement;
	let drawer = $state<HTMLDivElement>();
	let headings = $state<{ id: string; title: string }[]>([]);

	function closeNav() {
		navOpen = false;
		navTrigger?.focus();
	}

	function handleDrawerKey(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			closeNav();
		} else if (e.key === 'Tab' && drawer) {
			const items = Array.from(drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
			const first = items[0];
			const last = items[items.length - 1];
			if (e.shiftKey && document.activeElement === first) {
				e.preventDefault();
				last?.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first?.focus();
			}
		}
	}

	$effect(() => {
		if (!navOpen) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		requestAnimationFrame(() => drawer?.querySelector<HTMLElement>('button')?.focus());
		return () => {
			document.body.style.overflow = prevOverflow;
		};
	});

	// --- search deep-link: ?q= scrolls to and highlights the first match ---
	let contentEl: HTMLElement | null = $state(null);
	let marked: HTMLElement | null = null;

	function clearHighlight() {
		if (!marked) return;
		const parent = marked.parentNode;
		if (parent) {
			while (marked.firstChild) parent.insertBefore(marked.firstChild, marked);
			marked.remove();
			parent.normalize();
		}
		marked = null;
	}

	function scrollToFirstMatch(term: string) {
		clearHighlight();
		if (!contentEl || !term) return;
		const lower = term.toLowerCase();

		const walker = document.createTreeWalker(contentEl, NodeFilter.SHOW_TEXT, {
			acceptNode(node) {
				const tag = node.parentElement?.tagName;
				if (tag === 'SCRIPT' || tag === 'STYLE') return NodeFilter.FILTER_REJECT;
				return node.nodeValue && node.nodeValue.toLowerCase().includes(lower)
					? NodeFilter.FILTER_ACCEPT
					: NodeFilter.FILTER_SKIP;
			}
		});
		const textNode = walker.nextNode() as Text | null;
		if (!textNode || textNode.nodeValue === null) return;

		// wrap the first occurrence in a highlight mark (single text node, so
		// surroundContents cannot cross element boundaries)
		const start = textNode.nodeValue.toLowerCase().indexOf(lower);
		const range = document.createRange();
		range.setStart(textNode, start);
		range.setEnd(textNode, start + term.length);
		const mark = document.createElement('mark');
		mark.className = 'search-hit';
		range.surroundContents(mark);
		marked = mark;

		mark.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

	afterNavigate((navigation) => {
		navOpen = false;
		requestAnimationFrame(() => {
			headings = Array.from(contentEl?.querySelectorAll<HTMLHeadingElement>('h2[id]') ?? [])
				.map((heading) => ({ id: heading.id, title: heading.textContent?.trim() ?? '' }));
		});
		const q = navigation.to?.url.searchParams.get('q');
		if (q) {
			// the new page renders before afterNavigate resolves; one frame for safety
			requestAnimationFrame(() => scrollToFirstMatch(q));
		} else {
			clearHighlight();
		}
	});
</script>

<style>
	/* themed scrollbar — tokens flip with .theme-hal / .theme-pcb */
	.docs-nav {
		scrollbar-width: thin;
		scrollbar-color: var(--foreground) transparent;
	}
	.docs-nav::-webkit-scrollbar {
		width: 10px;
	}
	.docs-nav::-webkit-scrollbar-track {
		background: transparent;
	}
	.docs-nav::-webkit-scrollbar-thumb {
		background: var(--muted);
		border: 2px solid var(--foreground);
	}
	.docs-nav::-webkit-scrollbar-thumb:hover {
		background: var(--foreground);
	}
</style>

{#snippet navLinks()}
		<p
			class="text-xs font-bold uppercase tracking-widest text-muted-foreground underline decoration-2 underline-offset-4">
			{navTitle}
		</p>
		<nav class="mt-3 flex flex-col items-stretch gap-0.5">
			<a
				href={root}
				class={cn(
					'border-2 border-transparent px-2 py-1 text-sm transition-colors hover:border-foreground',
					pathname === root ? 'border-foreground bg-muted font-bold' : ''
				)}>
				Overview
			</a>
		</nav>
		{#each groups as group (group.title)}
			<p
				class="mt-4 px-2 text-xs font-bold uppercase tracking-widest text-muted-foreground underline decoration-2 underline-offset-4">
				{group.title}
			</p>
			<nav class="mt-1 flex flex-col items-stretch gap-0.5">
				{#each group.areas as a (a.slug)}
					<a
						href="{root}/{a.slug}"
						class={cn(
							'border-2 border-transparent px-2 py-1 text-sm transition-colors hover:border-foreground',
							area?.slug === a.slug ? 'border-foreground bg-muted font-bold' : ''
						)}>
						{a.title}
					</a>
				{/each}
			</nav>
		{/each}
		{#if extras.length}
			<p
				class="mt-4 px-2 text-xs font-bold uppercase tracking-widest text-muted-foreground underline decoration-2 underline-offset-4">
				More
			</p>
			<nav class="mt-1 flex flex-col items-stretch gap-0.5">
				{#each extras as e (e.slug)}
					<a
						href={e.href}
						class="border-2 border-transparent px-2 py-1 text-sm transition-colors hover:border-foreground">
						{e.title}
					</a>
				{/each}
			</nav>
		{/if}
{/snippet}

<svelte:window onkeydown={(e) => { if (navOpen) handleDrawerKey(e); }} />

<section class="{theme} flex flex-1 flex-col bg-background text-foreground">
	<!-- mobile: the sidebar is hidden below lg, so expose it through a drawer -->
	<div class="sticky top-[88px] z-40 border-b-2 border-foreground bg-background lg:hidden">
		<div class="mx-auto flex h-11 max-w-6xl items-center px-6">
			<button
				type="button"
				bind:this={navTrigger}
				class="-ml-2 flex min-w-0 items-center gap-2 border-2 border-transparent px-2 py-1 text-sm font-medium transition-colors hover:border-foreground"
				aria-label="Open docs menu"
				aria-expanded={navOpen}
				aria-controls="docs-mobile-nav"
				onclick={() => (navOpen = true)}>
				<Menu class="size-5 shrink-0" />
				<span class="truncate">
					{navTitle}{#if area}<span class="text-muted-foreground"> / {area.title}</span>{/if}
				</span>
			</button>
		</div>
	</div>

	{#if navOpen}
		<div
			class="fixed inset-0 z-[60] bg-black/50 lg:hidden"
			transition:fade={{ duration: 150 }}
			onclick={closeNav}
			aria-hidden="true">
		</div>
		<div
			id="docs-mobile-nav"
			bind:this={drawer}
			role="dialog"
			aria-modal="true"
			aria-label={navTitle}
			class="docs-nav fixed inset-y-0 left-0 z-[61] w-72 max-w-[85vw] overflow-y-auto overscroll-contain border-r-2 border-foreground bg-background px-4 pb-8 pt-4 lg:hidden"
			transition:fly={{ x: -320, duration: 200 }}>
			<div class="mb-3 flex items-center justify-between">
				<a href="/{rootLabel}" class="text-sm font-bold">typeCAD/{rootLabel}</a>
				<button
					type="button"
					class="border-2 border-transparent p-1 transition-colors hover:border-foreground"
					aria-label="Close docs menu"
					onclick={closeNav}>
					<X class="size-5" />
				</button>
			</div>
			{@render navLinks()}
		</div>
	{/if}

	<div
		class="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-10 px-6 py-10 lg:grid-cols-[220px_minmax(0,1fr)]">
		<aside class="hidden lg:block">
			<div
				class="docs-nav sticky top-28 max-h-[calc(100vh-6.5rem)] overflow-y-auto overscroll-contain pb-4 pr-1">
				{@render navLinks()}
			</div>
		</aside>

		<main class="min-w-0" bind:this={contentEl}>
			<nav class="text-xs text-muted-foreground" aria-label="Breadcrumb">
				<a href="/{rootLabel}" class="hover:text-foreground hover:underline">{rootLabel}</a> /
				<a href={root} class="hover:text-foreground hover:underline">docs</a>
				{#if area}
					/ <span class="text-foreground">{area.title}</span>
				{/if}
			</nav>

			{#if headings.length > 2}
				<details class="mt-6 border-2 border-foreground p-3">
					<summary class="cursor-pointer font-bold">On this page</summary>
					<nav aria-label="On this page" class="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
						{#each headings as heading (heading.id)}
							<a href="#{heading.id}" class="underline">{heading.title}</a>
						{/each}
					</nav>
				</details>
			{/if}
			{@render children?.()}

			<div class="mt-12 flex flex-col items-stretch justify-between gap-4 border-t-2 border-foreground pt-6 sm:flex-row sm:items-center">
				{#if prev}
					<a
						href="{root}/{prev.slug}"
						class={cn(buttonVariants({ variant: 'outline' }), 'flex-col items-start gap-0 h-auto py-2')}>
						<span class="text-xs text-muted-foreground">Previous</span>
						<span>{prev.title}</span>
					</a>
				{:else}
					<span></span>
				{/if}
				{#if next}
					<a
						href="{root}/{next.slug}"
						class={cn(buttonVariants({ variant: 'outline' }), 'flex-col items-end gap-0 h-auto py-2 text-right')}>
						<span class="text-xs text-muted-foreground">Next</span>
						<span>{next.title}</span>
					</a>
				{:else if index === areas.length - 1}
					<a href="/{rootLabel}" class={buttonVariants({ variant: 'outline' })}>Back to {rootLabel}</a>
				{/if}
			</div>
		</main>
	</div>
</section>

