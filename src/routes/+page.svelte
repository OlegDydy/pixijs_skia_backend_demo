<script lang="ts">
	import { sveltePixi } from '$lib/pixi.svelte';
	import { exampleScene } from '$lib/pixi/example';
	import { initializeSkia, SkiaRenderer } from '$lib/pixi/skiaBackend';
	import type { Surface } from 'canvaskit-wasm';

	let pixiContainer = $state<HTMLDivElement | null>(null);
	let skiaCanvas = $state<HTMLCanvasElement | null>(null);

	const pixi = sveltePixi(() => pixiContainer, {
		width: 600,
		height: 600,
		backgroundColor: '#b8c5e6',
		forceCanvas: true,
		eventMode: 'dynamic'
	})();

	if (pixi) {
		const scene = exampleScene();
		pixi.stage.addChild(scene);
	}

	let surface = $state<Surface | null>(null);
	$effect(() => {
		if (!skiaCanvas) return;
		const canvas = skiaCanvas;

		let disposed = false;
		initializeSkia().then((kit) => {
			surface = kit.MakeWebGLCanvasSurface(canvas);
			surface ||= kit.MakeSWCanvasSurface(canvas);
			if (disposed || !surface) {
				surface?.delete();
				surface = null;
			}
		});

		return () => {
			disposed = true;
			surface?.delete();
			surface = null;
		};
	});

	const skia = $derived(pixi && surface ? new SkiaRenderer(surface, pixi, true) : null);

	$effect(() => {
		if (!skia) return;

		skia.render();
	});
</script>

<h1>Тестовое приложение: PIXI.js + Skia Glue</h1>

<main>
	<section class="panel">
		<h2>Панель инструментов</h2>
		<div class="container">
			<p>🚧 Under construction 🏗️</p>
		</div>
	</section>
	<section class="panel">
		<h2>PIXI native</h2>
		<div bind:this={pixiContainer} class="container"></div>
	</section>
	<section class="panel">
		<h2>Skia render</h2>
		<div class="container">
			<canvas bind:this={skiaCanvas} width="600" height="600"></canvas>
		</div>
	</section>
</main>

<style>
	main {
		display: flex;
		gap: 0.5rem;
		padding: 1rem;
		border-radius: 0.5rem;
		background-color: oklch(0.4647 0.074 268.94);
	}

	.panel {
		background-color: oklch(0.5618 0.074 268.94);
		width: 100%;
		border-radius: 0.5rem;
		padding: 0.5rem;
	}

	.container > :global(canvas) {
		display: block;
	}
</style>
