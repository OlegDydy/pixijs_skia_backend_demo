import type { Paint, Path } from 'canvaskit-wasm';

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
