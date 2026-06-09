/**
 * Утилитарная функция для нахождения площади многоугольника. Знак результата указывает на направление обхода:
 * `+` — по часовой, `-` — против часовой (для Canvas где ось Y смотрит вниз).
 */
export default function signedArea(points: number[]): number {
	let prev = points.length - 2;
	let result = 0;
	for (let i = 0; i < points.length; i += 2) {
		result += points[prev] * points[i + 1] - points[prev + 1] * points[i];
		prev = i;
	}
	return result;
}
