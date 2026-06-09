import type { Paint } from 'canvaskit-wasm';
import { Color, type Texture } from 'pixi.js';
import { ensureSkia } from '../skia';

type PaintServer = {
	color: number;
	alpha: number;
	texture: Texture;
};

/** @todo Gradients and Image */
export default function convertColor(result: Paint, paintServer: PaintServer): Paint {
	const canvasKit = ensureSkia();

	const [r, g, b] = new Color(paintServer.color).toRgbArray();
	result.setColor(canvasKit.Color4f(r, g, b, paintServer.alpha));

	return result;
}
