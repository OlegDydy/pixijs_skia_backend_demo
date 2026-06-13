<script lang="ts">
	/* eslint-disable svelte/no-navigation-without-resolve */
	import { sveltePixi } from '$lib/pixi.svelte';
	import { exampleScene } from '$lib/pixi/example';
	import { initializeSkia, SkiaRenderer } from '$lib/pixi/skiaBackend';
	import type { CanvasKit, Surface } from '$lib/third_party/skia';

	let pixiContainer = $state<HTMLDivElement | null>(null);
	let skiaCanvas = $state<HTMLCanvasElement | null>(null);
	let downloadLink = $state<HTMLAnchorElement | null>(null);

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

	let canvasKit = $state<CanvasKit | null>(null);
	let surface = $state<Surface | null>(null);
	$effect(() => {
		if (!skiaCanvas) return;
		const canvas = skiaCanvas;

		let disposed = false;
		initializeSkia().then((kit) => {
			canvasKit = kit;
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

	function generatePDF() {
		const kit = canvasKit;
		const outputCanvas = skiaCanvas;
		const renderer = skia;
		if (!kit || !outputCanvas || !renderer) return;

		const doc = kit.MakePDFDocument(
			kit.PDFMetadata({
				title: 'Example PIXI.js Skia App Export',
				author: 'Unknown',
				subject: 'PDF export',
				keywords: 'pixi.js, skia, webassembly, patch'
			})
		);

		const { width, height } = outputCanvas;
		const canvas = doc.beginPage(width, height);
		renderer.render(canvas);
		doc.endPage();
		const pdf = doc.close();
		doc.delete();
		savePdf(pdf);
	}

	let timer: ReturnType<typeof setTimeout> | null = null;
	let lastBlob: string | undefined;

	function savePdf(doc: Uint8Array<ArrayBuffer>) {
		if (!downloadLink) return;

		if (lastBlob) {
			if (timer) {
				clearTimeout(timer);
			}
			URL.revokeObjectURL(lastBlob);

			timer = setTimeout(() => {
				timer = null;
				if (!lastBlob) return;

				URL.revokeObjectURL(lastBlob);
				lastBlob = undefined;
			}, 10000);
		}

		lastBlob = URL.createObjectURL(new Blob([doc], { type: 'application/pdf' }));
		downloadLink.href = lastBlob;
		downloadLink.click();
	}
</script>

<h1>Тестовое приложение: PIXI.js + Skia Glue</h1>

<main>
	<section class="panel" style="flex: 1 1 0">
		<h2>Панель инструментов</h2>
		<div class="tools">
			<p>🚧 Under construction 🏗️</p>
		</div>
	</section>
	<section class="panel">
		<h2>PIXI native</h2>
		<div bind:this={pixiContainer} class="container"></div>
	</section>
	<section class="panel">
		<a bind:this={downloadLink} hidden class="hidden-link" href="#" download="example.pdf">Download</a>
		<h2>Skia render <button class="btn" style="float: right;" onclick={generatePDF}>Сохранить как PDF</button></h2>
		<div class="container">
			<canvas bind:this={skiaCanvas} width="600" height="600"></canvas>
		</div>
	</section>
</main>

<style>
	:root {
		--primary: oklch(0.4206 0.1825 307.06);
	}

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

	.tools > * {
		margin-top: 0.25rem;
		width: 100%;

		&:first-child {
			margin-top: 0;
		}
	}

	.btn {
		appearance: unset;
		padding: 0.25rem 0.5rem;
		transition: all 0.2s ease-in-out;
		background: #fff;
		color: #000;
		border: none;
		border-radius: 0.5rem;
		cursor: pointer;
		font-size: 1rem;

		&:hover {
			background-color: color-mix(in srgb, var(--primary) 15%, #fff);
		}

		&:active {
			background-color: color-mix(in srgb, var(--primary) 25%, #fff);
		}

		&:focus {
			outline: none;
			box-shadow: 0 0 0 0.25rem color-mix(in srgb, var(--primary) 50%, transparent);
		}
	}
</style>
