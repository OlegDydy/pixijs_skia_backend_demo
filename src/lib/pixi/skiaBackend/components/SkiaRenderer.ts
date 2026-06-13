import { type Canvas, type Color as skColor, type Surface } from '$lib/third_party/skia';
import { Color, GraphicsGeometry, type Application } from 'pixi.js-legacy';
import { syncDrawData } from '../converters/syncDrawData';
import type { DrawData } from '../types';
import RenderVisitor from '../visitors/RenderVisitor';
import ImageCache from './ImageCache';

// https://skia.org/docs/user/modules/canvaskit/
// https://pixijs.com/7.x/guides/components/interaction
export default class SkiaRenderer {
	private _surface: Surface;
	private _pixi: Application;

	private _drawData: WeakMap<GraphicsGeometry, DrawData> = new WeakMap();
	private _imageCache: ImageCache = new ImageCache();
	private _renderer: RenderVisitor;

	private _bg: skColor;

	private _timer: number | null = null;

	get bicubic() {
		return this._renderer.bicubic;
	}

	set bicubic(value) {
		this._renderer.bicubic = value;
	}

	get running() {
		return this._timer != null;
	}

	set running(value) {
		value = !!value;
		if (value == this.running) return;

		if (value) {
			this._run();
		} else {
			cancelAnimationFrame(this._timer!);
			this._timer = null;
		}
	}

	constructor(surface: Surface, pixi: Application, running = false) {
		this._surface = surface;
		this._pixi = pixi;
		this._bg = new Float32Array(4);
		this._renderer = new RenderVisitor(this._imageCache, this._ensureSkiaData.bind(this));

		// На процессоре не особо эффективно считать бикубическую интерполяцию.
		if (!surface.reportBackendTypeIsGPU()) {
			this._renderer.bicubic = false;
		}

		// Bind callbacks
		this._render = this._render.bind(this);
		this._run = this._run.bind(this);

		if (running) this._run();
	}

	render(canvas?: Canvas) {
		if (this._surface.isDeleted()) throw new Error('Surface is deleted');

		if (canvas) {
			this._render(canvas);
		} else {
			this._surface.requestAnimationFrame(this._render);
		}
	}

	private _render(canvas: Canvas) {
		const { _pixi, _bg, _renderer } = this;

		const color = new Color(_pixi.renderer.options.backgroundColor);
		_bg.set(color.toRgbArray());
		_bg[3] = color.alpha;
		canvas.clear(_bg);

		_renderer.canvas = canvas;
		_renderer.visit(_pixi.stage);
	}

	private _run(): void {
		this.render();
		this._timer = requestAnimationFrame(this._run);
	}

	private _ensureSkiaData(data: GraphicsGeometry): DrawData {
		const { _drawData } = this;

		let result: DrawData | undefined = _drawData.get(data);
		if (!result) {
			result = { drawings: [], dirty: -1, clearDirty: -1 };
			_drawData.set(data, result);
		}

		return syncDrawData(result, data);
	}
}
