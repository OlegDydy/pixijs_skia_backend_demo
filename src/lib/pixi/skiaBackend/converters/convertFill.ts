import type { Paint } from '$lib/third_party/skia';
import type { FillStyle } from 'pixi.js';
import { ensureSkia } from '../skia';
import convertColor from './convertColor';

export default function convertFill(fill: FillStyle): Paint {
	const kit = ensureSkia();

	const result = new kit.Paint();
	result.setStyle(kit.PaintStyle.Fill);
	result.setAntiAlias(true);

	return convertColor(result, fill);
}
