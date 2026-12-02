import { createHighlighterCoreSync } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import vesper from 'shiki/themes/vesper.mjs';
import typescript from 'shiki/langs/typescript.mjs';
import json from 'shiki/langs/json.mjs';
import shellscript from 'shiki/langs/shellscript.mjs';
import html from 'shiki/langs/html.mjs';
import css from 'shiki/langs/css.mjs';
import markdown from 'shiki/langs/markdown.mjs';
import yaml from 'shiki/langs/yaml.mjs';

// sync + JS regex engine so SSR and hydration produce identical markup
const highlighter = createHighlighterCoreSync({
	themes: [vesper],
	langs: [typescript, json, shellscript, html, css, markdown, yaml],
	engine: createJavaScriptRegexEngine()
});

export function langFromLabel(label: string): string {
	if (label === 'terminal') return 'shellscript';
	if (label === 'style') return 'css';
	if (label === 'frontmatter') return 'yaml';
	if (/\.md\b/.test(label)) return 'markdown';
	if (/\.json\b/.test(label)) return 'json';
	if (/\.ts\b|<script>/.test(label)) return 'typescript';
	if (/\.ui\b/.test(label)) return 'html';
	return 'text';
}

export function highlight(code: string, lang: string): string {
	return highlighter.codeToHtml(code, { lang, theme: 'vesper' });
}
