import fs from 'node:fs';
import CanvasKitInit from './canvaskit.js';

async function main() {
	const kit = await CanvasKitInit();

	const doc = kit.MakePDFDocument(kit.PDFMetadata({ title: 'New Document' }));

	const canvas = doc.beginPage(200, 200, 0);

	const paint = new kit.Paint();
	paint.setStyle(kit.PaintStyle.Fill);
	paint.setAntiAlias(true);
	paint.setColor(kit.Color4f(1, 0, 0));

	canvas.drawCircle(50, 50, 50, paint);

	doc.endPage();

	const pdf = doc.close();
	fs.writeFileSync('out.pdf', pdf);
	console.log('Result is written into `out.pdf`');
}

main().then(
	() => process.exit(0),
	(e) => {
		console.error(e);
		process.exit(-1);
	}
);
