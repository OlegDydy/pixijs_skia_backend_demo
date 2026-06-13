import type { CanvasKit, Image } from '$lib/third_party/skia';
import { ensureSkia } from '../skia';

export default class ImageCache {
	private _kit: CanvasKit;
	private _data: Record<string, Image | Promise<Image>> = {};
	private _canvas: OffscreenCanvas;
	private _ctx: OffscreenCanvasRenderingContext2D;

	constructor() {
		this._kit = ensureSkia();
		this._canvas = new OffscreenCanvas(100, 100);
		const ctx = this._canvas.getContext('2d');
		if (!ctx) throw new Error('Can not create 2D context');

		this._ctx = ctx;
	}

	get(url: string): Image | null {
		const { _data } = this;
		const result = _data[url];
		if (!result) {
			_data[url] = this._load(url);
			return null;
		}
		if (result instanceof Promise) {
			return null;
		}

		return result;
	}

	load(url: string): Promise<Image> {
		const { _data } = this;
		let result = _data[url];
		if (!result) {
			result = this._load(url);
			_data[url] = result;
		}
		if (result instanceof Promise) {
			return result;
		}

		return Promise.resolve(result);
	}

	private async _load(url: string): Promise<Image> {
		const { _data, _kit, _canvas, _ctx } = this;

		const img = await new Promise<HTMLImageElement>((resolve, reject) => {
			const result = document.createElement('img');
			result.onload = () => resolve(result);
			result.onerror = (_: string | Event, _src?: string, _line?: number, _colno?: number, error?: Error) =>
				reject(error || new Error('Error during loading'));
			result.src = url;
			result.loading = 'eager';
		});

		_canvas.width = img.width;
		_canvas.height = img.height;
		_ctx.drawImage(img, 0, 0);
		const data = _ctx.getImageData(0, 0, img.width, img.height);

		const skiaImage = _kit.MakeImage(
			{
				alphaType: _kit.AlphaType.Unpremul,
				colorType: _kit.ColorType.RGBA_8888,
				colorSpace: _kit.ColorSpace.SRGB,
				width: data.width,
				height: data.height
			},
			data.data,
			4 * data.width
		);
		if (!skiaImage) throw new Error('Can not create Skia Image');

		_data[url] = skiaImage;
		return skiaImage;
	}
}
