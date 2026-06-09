import type { Paint } from 'canvaskit-wasm';
import type { FillStyle } from 'pixi.js';
import { ensureSkia } from '../skia';
import convertColor from './convertColor';

export default function convertFill(fill: FillStyle): Paint {
	const canvasKit = ensureSkia();

	const result = new canvasKit.Paint();
	result.setStyle(canvasKit.PaintStyle.Fill);
	result.setAntiAlias(true);

	return convertColor(result, fill);
}
