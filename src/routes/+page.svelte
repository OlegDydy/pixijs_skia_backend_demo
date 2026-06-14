<script lang="ts">
	import imageUrl from '$lib/assets/image.png?url';
	import { sveltePixi } from '$lib/pixi.svelte';
	import { exampleScene } from '$lib/pixi/example';
	import { initializeSkia, SkiaRenderer } from '$lib/pixi/skiaBackend';
	import type { CanvasKit, Surface } from '$lib/third_party/skia';
	import { Color, DisplayObject, Graphics, Sprite, type Application, type IPointData } from 'pixi.js';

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

	// Interaction

	function pointerDown(e: PointerEvent & { currentTarget: HTMLCanvasElement }) {
		if (!skia) return;

		const { x, y } = getCoords(e.currentTarget, e);
		skia.mousedown(x, y);
	}

	function pointerUp(e: PointerEvent & { currentTarget: HTMLCanvasElement }) {
		if (!skia) return;

		const { x, y } = getCoords(e.currentTarget, e);
		skia.mouseup(x, y);
	}

	function getCoords(target: HTMLElement, event: MouseEvent): IPointData {
		const rect = target.getBoundingClientRect();

		return { x: event.clientX - rect.x, y: event.clientY - rect.y };
	}

	function loadExample() {
		if (!pixi) return;

		const scene = exampleScene();
		pixi.stage.addChild(scene);
	}

	function clearScene() {
		if (!pixi) return;

		const { children } = pixi.stage;
		for (let i = children.length; i--; ) {
			children[i].destroy();
		}
	}

	function randomLine() {
		if (!pixi) return;

		const a = randomCoord(pixi);
		const b = randomCoord(pixi);

		const g = new Graphics();
		g.lineStyle(lerp(1, 20, Math.random()), randomColor(), 1)
			.moveTo(a.x, a.y)
			.lineTo(b.x, b.y);
		pixi.stage.addChild(g);
	}

	function randomEllipse() {
		if (!pixi) return;

		const g = new Graphics();
		g.beginFill(randomColor())
			.drawEllipse(0, 0, lerp(8, 180, Math.random()), lerp(8, 180, Math.random()))
			.endFill();
		setRandomTransform(pixi, g);
		pixi.stage.addChild(g);
	}

	function randomRect() {
		if (!pixi) return;

		const w = lerp(8, 180, Math.random());
		const h = lerp(8, 180, Math.random());
		const g = new Graphics();
		g.beginFill(randomColor())
			.drawRect(w * -0.5, h * -0.5, w, h)
			.endFill();
		setRandomTransform(pixi, g);
		pixi.stage.addChild(g);
	}

	function randomRoundRect() {
		if (!pixi) return;

		const w = lerp(8, 180, Math.random());
		const h = lerp(8, 180, Math.random());
		const g = new Graphics();
		g.beginFill(randomColor())
			.drawRoundedRect(w * -0.5, h * -0.5, w, h, lerp(1, Math.min(w, h) * 0.5, Math.random()))
			.endFill();
		setRandomTransform(pixi, g);
		pixi.stage.addChild(g);
	}

	function randomPicture() {
		if (!pixi) return;

		const s = Sprite.from(imageUrl);
		setRandomTransform(pixi, s);
		pixi.stage.addChild(s);
	}

	function randomStar() {
		if (!pixi) return;

		const g = new Graphics();
		g.beginFill(randomColor());
		for (let i = 0; i < 5; i++) {
			const a = i * 0.8 * Math.PI;
			const x = 100 * Math.cos(a);
			const y = 100 * Math.sin(a);

			if (i) {
				g.lineTo(x, y);
			} else {
				g.moveTo(x, y);
			}
		}
		g.endFill();
		setRandomTransform(pixi, g);
		pixi.stage.addChild(g);
	}

	function interactiveFigure() {
		if (!pixi) return;

		const g = new Graphics();
		const color = randomColor();
		g.beginFill(color);
		g.moveTo(-30, -30).lineTo(30, -30).lineTo(-30, 30);
		g.beginHole().moveTo(-10, -10).lineTo(10, -10).lineTo(10, 10).lineTo(-10, 10).endHole();
		g.endFill();
		g.on('pointerdown', () => {
			alert(`Click on figure with color ${color}`);
		});
		setRandomTransform(pixi, g);
		pixi.stage.addChild(g);
	}

	function randomColor() {
		return new Color({ h: 360 * Math.random(), s: 100, v: 100 }).toHex();
		// return `#${(Math.random() * 0x1_00_00_00 | 0).toString(16).padStart(6, '0')}`;
	}

	function randomCoord(pixi: Application): IPointData {
		const { width, height } = pixi.view;

		return {
			x: width * 0.1 + width * 0.8 * Math.random(),
			y: height * 0.1 + height * 0.8 * Math.random()
		};
	}

	function setRandomTransform(pixi: Application, figure: DisplayObject) {
		const { x, y } = randomCoord(pixi);
		figure.position.set(x, y);
		figure.rotation = Math.random() * 2 * Math.PI;
		figure.scale.set(lerp(0.5, 1.5, Math.random()), lerp(0.5, 1.5, Math.random()));
	}

	function lerp(a: number, b: number, t: number) {
		return a + (b - a) * t;
	}
</script>

<h1>Тестовое приложение: PIXI.js + Skia Glue</h1>

<main>
	<section class="panel" style="flex: 1 1 0">
		<h2>Панель инструментов</h2>
		<div class="tools">
			<button class="btn" onclick={loadExample}>Загрузить пример</button>
			<button class="btn" onclick={clearScene}>Очистить сцену</button>
			<hr />
			<button class="btn" onclick={randomLine}>Линию</button>
			<button class="btn" onclick={randomEllipse}>Эллипс</button>
			<button class="btn" onclick={randomRect}>Прямоугольник</button>
			<button class="btn" onclick={randomRoundRect}>Скругленный прямоугольник</button>
			<button class="btn" onclick={randomPicture}>Изображение</button>
			<button class="btn" onclick={randomStar}>Звезда</button>
			<button class="btn" onclick={interactiveFigure}>Кликабельная фигура</button>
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
			<canvas bind:this={skiaCanvas} width="600" height="600" onpointerdown={pointerDown} onpointerup={pointerUp}
			></canvas>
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
		margin-top: 0.5rem;
		width: 100%;

		&:first-child {
			margin-top: 0;
		}
	}

	hr {
		margin: 0;
		display: block;
		border: none;
		border-top: 1px solid #fff;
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
			box-shadow: 0 0 0 0.25rem color-mix(in srgb, var(--primary) 75%, transparent);
		}
	}
</style>
