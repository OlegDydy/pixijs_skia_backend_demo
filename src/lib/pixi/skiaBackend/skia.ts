import type { CanvasKit } from "canvaskit-wasm";
import CanvasKitInit from "canvaskit-wasm";
import skiaWasmUrl from 'canvaskit-wasm/bin/canvaskit.wasm?url';

let canvasKit: CanvasKit | null = null;
export async function initializeSkia() {
	if (canvasKit) return canvasKit;

	canvasKit = await CanvasKitInit({
		locateFile: (file) => {
			console.log('[Skia] Requested to load file "%s"', file);
			return skiaWasmUrl;
		}
	});

	return canvasKit;
}

export function skiaInitialized() {
	return !!canvasKit;
}

export function ensureSkia(): CanvasKit {
	if (!canvasKit) throw new Error('Skia is not initialized');

	return canvasKit;
}
