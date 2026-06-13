import type { Canvas } from '$lib/third_party/skia';
import { GraphicsGeometry, ImageResource, type Graphics, type Sprite } from 'pixi.js';
import ImageCache from '../components/ImageCache';
import type { DrawData } from '../types';
import AbstractVisitor from './AbstractVisitor';

type EnsureDrawData = (graphics: GraphicsGeometry) => DrawData;

export default class RenderVisitor extends AbstractVisitor {
	private _imageCache;
	private _ensureDrawData: EnsureDrawData;

	canvas: Canvas = <Canvas>(<unknown>null);

	bicubic = true;

	constructor(imageCache: ImageCache, ensureData: EnsureDrawData) {
		super();
		this._ensureDrawData = ensureData;
		this._imageCache = imageCache;
	}

	protected _visitGraphics(node: Graphics): void {
		const { canvas } = this;
		const { drawings } = this._ensureDrawData(node.geometry);

		for (const { fill, stroke, path } of drawings) {
			const m = node.transform.worldTransform;

			canvas.save();
			// prettier-ignore
			canvas.concat([
				m.a, m.c, m.tx,
				m.b, m.d, m.ty,
				  0,   0,    1,
			]);

			if (fill) canvas.drawPath(path, fill);
			if (stroke) canvas.drawPath(path, stroke);
			canvas.restore();
		}
	}

	protected _visitSprite(node: Sprite): void {
		const { _imageCache, bicubic, canvas } = this;
		const { resource } = node.texture.baseTexture;

		if (resource instanceof ImageResource) {
			const img = _imageCache.get(resource.url);
			if (!img) return;

			const m = node.transform.worldTransform;
			canvas.save();
			// prettier-ignore
			canvas.concat([
				m.a, m.c, m.tx,
				m.b, m.d, m.ty,
				  0,   0,    1,
			]);
			const dx = -node.anchor.x * resource.width;
			const dy = -node.anchor.y * resource.height;
			if (bicubic) {
				canvas.drawImageCubic(img, dx, dy, 0, 0);
			} else {
				canvas.drawImage(img, dx, dy);
			}
			canvas.restore();
		}
	}
}
