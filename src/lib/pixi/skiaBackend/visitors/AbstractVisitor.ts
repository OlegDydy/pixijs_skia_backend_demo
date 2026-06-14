import { Container, Graphics, Sprite, type DisplayObject } from 'pixi.js';

export default abstract class AbstractVisitor {
	visit(node: DisplayObject): true | void {
		if (!node.visible) return;

		if (node instanceof Sprite) {
			if (this._visitSprite(node)) return true;
		} else if (node instanceof Graphics) {
			if (this._visitGraphics(node)) return true;
		}

		if (node instanceof Container) {
			if (this._visitContainer(node)) return true;
		}
	}

	protected _visitContainer(node: Container): true | void {
		for (const child of node.children) {
			if (this.visit(child)) return true;
		}
	}

	protected abstract _visitGraphics(node: Graphics): true | void;

	protected abstract _visitSprite(node: Sprite): true | void;
}
