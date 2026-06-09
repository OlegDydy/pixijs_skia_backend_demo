import type { Paint, StrokeCap, StrokeJoin } from 'canvaskit-wasm';
import { LINE_CAP, LINE_JOIN, type LineStyle } from 'pixi.js';
import { ensureSkia } from '../skia';
import convertColor from './convertColor';

export default function convertStroke(lineStyle: LineStyle): Paint {
	const canvasKit = ensureSkia();
	const result = new canvasKit.Paint();
	result.setStyle(canvasKit.PaintStyle.Stroke);
	result.setAntiAlias(true);

	result.setStrokeCap(mapPixiSkiaStrokeCap(lineStyle.cap));
	result.setStrokeJoin(mapPixiSkiaStrokeJoin(lineStyle.join));
	result.setStrokeMiter(lineStyle.miterLimit);
	result.setStrokeWidth(lineStyle.width);

	return convertColor(result, lineStyle);
}

function mapPixiSkiaStrokeCap(cap: LINE_CAP): StrokeCap {
	const canvasKit = ensureSkia();
	switch (cap) {
		case LINE_CAP.BUTT:
			return canvasKit.StrokeCap.Butt;
		case LINE_CAP.ROUND:
			return canvasKit.StrokeCap.Round;
		case LINE_CAP.SQUARE:
			return canvasKit.StrokeCap.Square;
	}
}

function mapPixiSkiaStrokeJoin(join: LINE_JOIN): StrokeJoin {
	const canvasKit = ensureSkia();
	switch (join) {
		case LINE_JOIN.MITER:
			return canvasKit.StrokeJoin.Miter;
		case LINE_JOIN.BEVEL:
			return canvasKit.StrokeJoin.Bevel;
		case LINE_JOIN.ROUND:
			return canvasKit.StrokeJoin.Round;
	}
}
