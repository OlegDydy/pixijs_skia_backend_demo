import { type Canvas, type Color as skColor, type Surface } from '$lib/third_party/skia';
import { Color, FederatedPointerEvent, Graphics, GraphicsGeometry, type Application } from 'pixi.js-legacy';
import { syncDrawData } from '../converters/syncDrawData';
import type { DrawData } from '../types';
import RenderVisitor from '../visitors/RenderVisitor';
import ImageCache from './ImageCache';
import PointerVisitor from '../visitors/PointerVisitor';

// https://skia.org/docs/user/modules/canvaskit/
// https://pixijs.com/7.x/guides/components/interaction
export default class SkiaRenderer {
	private _surface: Surface;
	private _pixi: Application;

	private _drawData: WeakMap<GraphicsGeometry, DrawData> = new WeakMap();
	private _imageCache: ImageCache = new ImageCache();
	private _renderer: RenderVisitor;
	private _clickHandler: PointerVisitor;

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

	// Рендерер работает со всеми поверхностями для рисования, но теоретически не не все они являются интерактивными.
	mousedown(x: number, y: number) {
		const { _clickHandler, _pixi } = this;
		const boundary = _pixi.renderer.events.rootBoundary;

		_clickHandler.cursor.x = x;
		_clickHandler.cursor.y = y;
		_clickHandler.listenerName = 'pointerdown';
		_clickHandler.onFound = (_currentTarget, target) => {
			target.emit('pointerdown', new FederatedPointerEvent(boundary));
		};
		_clickHandler.visit(_pixi.stage);
	}

	mousemove(x: number, y: number) {
		const { _clickHandler, _pixi } = this;
		const boundary = _pixi.renderer.events.rootBoundary;

		_clickHandler.cursor.x = x;
		_clickHandler.cursor.y = y;
		_clickHandler.listenerName = 'pointermove';
		_clickHandler.onFound = (_currentTarget, target) => {
			target.emit('pointermove', new FederatedPointerEvent(boundary));
			// target.emit('globalmousemove', new FederatedPointerEvent(boundary));
		};
		_clickHandler.visit(_pixi.stage);
	}

	mouseup(x: number, y: number) {
		const { _clickHandler, _pixi } = this;
		const boundary = _pixi.renderer.events.rootBoundary;

		_clickHandler.cursor.x = x;
		_clickHandler.cursor.y = y;
		_clickHandler.listenerName = 'pointerup';
		_clickHandler.onFound = (_currentTarget, target) => {
			target.emit('pointerup', new FederatedPointerEvent(boundary));
		};
		_clickHandler.visit(_pixi.stage);
	}

	constructor(surface: Surface, pixi: Application, running = false) {
		this._surface = surface;
		this._pixi = pixi;
		this._bg = new Float32Array(4);

		const ensureSkiaData = this._ensureSkiaData.bind(this);
		this._renderer = new RenderVisitor(this._imageCache, ensureSkiaData);
		this._clickHandler = new PointerVisitor(this._imageCache, ensureSkiaData);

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
