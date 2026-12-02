<script lang="ts">
	import { cn } from '$lib/utils';
	import { highlight, langFromLabel } from '$lib/highlight';

	interface Props {
		code: string;
		label?: string;
		/** shiki language; inferred from the label when omitted */
		lang?: string;
		class?: string;
	}

	let { code, label = '', lang, class: className }: Props = $props();

	const html = $derived(highlight(code, lang ?? langFromLabel(label)));

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout>;

	async function copy() {
		await navigator.clipboard.writeText(code);
		copied = true;
		clearTimeout(timer);
		timer = setTimeout(() => (copied = false), 1500);
	}
</script>

<div class={cn('border-2 border-foreground bg-[#101010] shadow-sm', className)}>
	<div class="flex items-center justify-between border-b-2 border-zinc-800 px-3 py-1">
		<span class="text-xs text-zinc-400">{label}</span>
		<button
			onclick={copy}
			class="border border-zinc-700 px-2 py-0.5 text-xs text-zinc-400 transition-colors
				hover:border-zinc-400 hover:text-zinc-100">
			{copied ? 'copied!' : 'copy'}
		</button>
	</div>
	<div class="[&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:text-xs [&_pre]:leading-relaxed">
		{@html html}
	</div>
</div>
