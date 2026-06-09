import { Container, Graphics, Sprite } from 'pixi.js-legacy';
import imageUrl from "$lib/assets/image.png?url"

export function exampleScene() {
	const mainContainer = new Container();
	const subContainer = new Container();
	const g1 = new Graphics();
	const g2 = new Graphics();
	const g3 = new Graphics();
	const g4 = new Graphics();
	const g5 = new Graphics();
	const s1 = Sprite.from(imageUrl);

	s1.anchor.set(0.5);
	s1.scale.set(1.2);
	s1.rotation = 45;

	g5.position.set(400, 400);
	g5.scale.set(0.8, 1);

	g1.beginFill('#ff0000').drawEllipse(0, 0, 200, 100).endFill();
	g1.position.set(200, 100);
	g1.angle = 30;
	g1.scale.set(1, 1.5);
	g1.on('pointerdown', () => {
		g1.position.set(g1.position.x == 200 ? 400 : 200, 100);
	});

	g2.beginFill('#0000ff');
	// star and rect
	for (let i = 0; i < 5; i++) {
		const a = i * 4 / 5 * Math.PI;
		const x = 100 * Math.cos(a);
		const y = 100 * Math.sin(a);
		if (!i) {
			g2.moveTo(x, y);
		} else {
			g2.lineTo(x, y);
		}
	}
	g2.beginHole().moveTo(-50, -75).lineTo(-50, 75).lineTo(50, 75).lineTo(50, -75).closePath().endHole();
	const s = 0.5;
	g2.beginHole().moveTo(-50 * s, -75 * s).lineTo(-50 * s, 75 * s).lineTo(50 * s, 75 * s).lineTo(50 * s, -75 * s).closePath().endHole();

	// rect and rect
	// g2.moveTo(-50, -75).lineTo(50, -75).lineTo(50, 75).lineTo(-50, 75).closePath();
	// g2.beginHole().moveTo(0, 0).lineTo(100, 0).lineTo(100, 150).lineTo(0, 150).closePath().endHole();
	// g2.beginHole().moveTo(0, 0).lineTo(0, 150).lineTo(100, 150).lineTo(100, 0).closePath().endHole();

	g2.endFill();
	// g2.beginFill('#0000ff').drawRect(-50, -75, 100, 150).drawRect(0, 0, 100, 150).endFill();
	g2.position.set(120, 60);
	g2.angle = 15;
	g2.scale.set(1.5, 1.7);
	g2.on('pointerup', () => {
		alert('g2 pointerup!');
	});

	g3.lineStyle(10, '#ffffff', 1).moveTo(0, 0).lineTo(150, 100);
	g3.position.set(0, 200);
	g3.angle = -20;

	g4.lineStyle(10, '#ffff00', 1).moveTo(0, 70).lineTo(150, -30);
	g4.position.set(0, 200);
	g4.angle = -20;

	subContainer.position.set(75, 50);
	subContainer.addChild(g3, g4);
	g5.addChild(s1);
	mainContainer.addChild(subContainer, g1, g2, g5);

	return mainContainer;
}
