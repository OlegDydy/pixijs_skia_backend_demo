import type { PathBuilder } from '$lib/third_party/skia';
import { Polygon, SHAPES, type GraphicsData, type IShape } from 'pixi.js';
import { ensureSkia } from '../skia';
import ensureWinding from '../utils/ensureWinding';

/**
 * PIXI работает в OpenGL формате, а Skia это классическая библиотека для 2D графики.
 * В последних версиях PIXI полностью перешла на OpenGL поэтому вывод там будет отличаться от legacy-режима.
 * Никто, конечно, не запретит нам и в Skia рисовать OpenGL буферы треугольниками.
 * С точки зрения вывода это будет даже проще чем конвертер так как PIXI сама подготовит нам все данные.
 */
export function convertPath(shape: IShape, holes: GraphicsData[] = []) {
	const kit = ensureSkia();
	const builder = new kit.PathBuilder();

	switch (shape.type) {
		case SHAPES.POLY: {
			loadPath(builder, shape.points, shape.closeStroke, true);

			// only Poly can be target and child for holes
			for (const hole of holes) {
				const shape = hole.shape as Polygon;
				loadPath(builder, shape.points, shape.closeStroke, false);
			}
			break;
		}
		case SHAPES.RECT:
			builder.addRect(kit.XYWHRect(shape.x, shape.y, shape.width, shape.height));
			break;
		case SHAPES.CIRC:
			builder.addCircle(shape.x, shape.y, shape.radius);
			break;
		case SHAPES.ELIP:
			builder.addOval(kit.XYWHRect(shape.x - shape.width, shape.y - shape.height, 2 * shape.width, 2 * shape.height));
			break;
		case SHAPES.RREC:
			builder.addRRect(
				kit.RRectXY(kit.XYWHRect(shape.x, shape.y, shape.width, shape.height), shape.radius, shape.radius)
			);
			break;
	}

	const result = builder.snapshot();
	builder.delete();
	return result;
}

function loadPath(builder: PathBuilder, points: number[], closed = false, clockwise = true) {
	points = ensureWinding(points, clockwise);
	builder.moveTo(points[0], points[1]);
	for (let i = 2; i < points.length; i += 2) {
		builder.lineTo(points[i], points[i + 1]);
	}
	if (closed) builder.close();
}
