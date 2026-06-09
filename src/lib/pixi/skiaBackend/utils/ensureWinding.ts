import signedArea from "./signedArea";

/**
 * Утилитарная функция аналогичная встроенной в пайплайн PIXI для обеспечения правильного направления обхода
 * контуров
 */
export default function ensureWinding(points: number[], clockwise = true): number[] {
	if (clockwise === (signedArea(points) >= 0)) return [...points];

	const result: number[] = [];
	for (let i = points.length; (i -= 2) >= 0;) {
		result.push(points[i], points[i + 1]);
	}
	return result;
}
