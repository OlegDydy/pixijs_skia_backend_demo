import type { GraphicsGeometry } from 'pixi.js';
import type { DrawData, Drawing } from '../types';
import { convertPath } from './convertPath';
import convertFill from './convertFill';
import convertStroke from './convertStroke';

/** @todo Использование защищенных полей обычно не самая хорошая идея (впрочем как и monkey-patching) */
export function syncDrawData(skiaData: DrawData, pixiData: GraphicsGeometry): DrawData {
	const { dirty, clearDirty } = <{ dirty: number; clearDirty: number }>(<unknown>pixiData);

	if (clearDirty !== skiaData.clearDirty) {
		skiaData.clearDirty = clearDirty;

		for (const drawing of skiaData.drawings) {
			drawing.path.delete();
			drawing.fill?.delete();
			drawing.stroke?.delete();
		}
		skiaData.drawings.length = 0;
	}

	if (skiaData.dirty !== dirty) {
		skiaData.dirty = dirty;

		// update existing
		for (let i = 0; i < skiaData.drawings.length; i++) {
			const drawing = skiaData.drawings[i];
			const { shape, holes } = pixiData.graphicsData[i];
			if (drawing.holes !== holes.length) {
				drawing.holes = holes.length;
				drawing.path.delete();
				drawing.path = convertPath(shape, holes);
			}
		}

		// and add new items
		for (let i = skiaData.drawings.length; i < pixiData.graphicsData.length; i++) {
			const { fillStyle, lineStyle, shape, holes } = pixiData.graphicsData[i];

			const drawing: Drawing = {
				fill: null,
				stroke: null,
				path: convertPath(shape, holes),
				holes: holes.length
			};
			skiaData.drawings.push(drawing);

			if (fillStyle.visible) {
				drawing.fill = convertFill(fillStyle);
			}

			if (lineStyle.visible) {
				drawing.stroke = convertStroke(lineStyle);
			}
		}
	}

	return skiaData;
}
