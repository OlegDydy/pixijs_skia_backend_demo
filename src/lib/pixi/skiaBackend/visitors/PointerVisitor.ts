import {
	Container,
	DisplayObject,
	GraphicsGeometry,
	ImageResource,
	type DisplayObjectEvents,
	type Graphics,
	type IPointData,
	type Sprite
} from 'pixi.js';
import ImageCache from '../components/ImageCache';
import type { DrawData } from '../types';
import AbstractVisitor from './AbstractVisitor';

type EnsureDrawData = (graphics: GraphicsGeometry) => DrawData;

export default class PointerVisitor extends AbstractVisitor {
	private _imageCache;
	private _ensureDrawData: EnsureDrawData;
	private _cursor: IPointData = { x: 0, y: 0 };
	private _lastKnownListener: DisplayObject | null = null;

	cursor: IPointData = { x: 0, y: 0 };
	listenerName: keyof DisplayObjectEvents = 'mousedown';
	onFound: ((currentTarget: DisplayObject, target: DisplayObject) => void) | null = null;

	constructor(imageCache: ImageCache, ensureData: EnsureDrawData) {
		super();
		this._ensureDrawData = ensureData;
		this._imageCache = imageCache;
	}

	visit(node: DisplayObject): true | void {
		const { _lastKnownListener: prevListener } = this;
		try {
			if (node.eventNames().includes(this.listenerName)) {
				this._lastKnownListener = node;
			}
			return super.visit(node);
		} finally {
			this._lastKnownListener = prevListener;
		}
	}

	protected _visitContainer(node: Container): true | void {
		for (let i = node.children.length; i--; ) {
			if (this.visit(node.children[i])) return true;
		}
	}

	protected _visitGraphics(node: Graphics): true | void {
		const { cursor, _cursor: newCursor, onFound, _lastKnownListener } = this;
		const { drawings } = this._ensureDrawData(node.geometry);

		const m = node.transform.worldTransform.clone().invert();
		m.apply(cursor, newCursor);
		for (const { fill, path } of drawings) {
			if (fill && fill.getColor()[3] > 0 && path.contains(newCursor.x, newCursor.y)) {
				// Мы ловим попадание в любом случае, чтобы нельзя было кликнуть на нижестоящий элемент
				// но ручку дергаем только если был искомый обработчик
				if (onFound && _lastKnownListener) onFound(_lastKnownListener, node);

				return true;
			}
		}
	}

	protected _visitSprite(node: Sprite): true | void {
		const { _imageCache, cursor, _cursor: newCursor, onFound, _lastKnownListener } = this;
		const { resource } = node.texture.baseTexture;

		node.eventNames();

		if (!(resource instanceof ImageResource)) return;

		const img = _imageCache.get(resource.url);
		if (!img) return;

		const m = node.transform.worldTransform.clone().invert();
		const { x, y } = m.apply(cursor, newCursor);
		const { width, height } = resource;
		const left = -node.anchor.x * width;
		const top = -node.anchor.y * height;
		const right = left + width;
		const bottom = top + height;

		// Можно сделать чуть более сложную проверку и просемплировать текстуру, чтобы определить
		// не кликнули ли мы по прозрачному пикселю, но думаю это лишнее усложнение.
		if (left <= x && x <= right && top <= y && y <= bottom) {
			if (onFound && _lastKnownListener) onFound(_lastKnownListener, node);
			return true;
		}
	}
}
