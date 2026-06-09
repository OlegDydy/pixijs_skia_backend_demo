import { browser } from '$app/environment';
import { Application, type IApplicationOptions } from 'pixi.js';
import { value, type MaybeGetter } from './utils/maybeGetter';
import { onDestroy } from 'svelte';

export function sveltePixi(
	pixiContainer: MaybeGetter<HTMLElement | null | undefined>,
	options?: Partial<IApplicationOptions>
) {
	const pixi = browser ? new Application(options) : null;

	$effect(() => {
		const container = value(pixiContainer);
		if (!container || !pixi) return;

		const canvas = pixi.view as HTMLCanvasElement;
		container.appendChild(canvas);

		return () => {
			canvas.remove();
		};
	});

	onDestroy(() => {
		pixi?.destroy();
	});

	return () => pixi;
}
