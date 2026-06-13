import type { Paint, Path } from '$lib/third_party/skia';

export type Drawing = {
	fill: Paint | null;
	stroke: Paint | null;
	path: Path;
	holes: number;
};

export type DrawData = {
	drawings: Drawing[];
	dirty: number;
	clearDirty: number;
};
