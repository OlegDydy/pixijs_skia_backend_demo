import type { Paint } from '$lib/third_party/skia';
import { Color, type Texture } from 'pixi.js';
import { ensureSkia } from '../skia';

type PaintServer = {
	color: number;
	alpha: number;
	texture: Texture;
};

/** @todo Gradients and Image */
export default function convertColor(result: Paint, paintServer: PaintServer): Paint {
	const kit = ensureSkia();

	const [r, g, b] = new Color(paintServer.color).toRgbArray();
	result.setColor(kit.Color4f(r, g, b, paintServer.alpha));

	return result;
}
