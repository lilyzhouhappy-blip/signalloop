const sharp = require('sharp');
const path = require('node:path');

(async () => {
  const names = ['01-loop', '02-signal', '03-link'];
  const cards = await Promise.all(names.map(async name => {
    await sharp(path.join(__dirname, `${name}-board.svg`)).png().toFile(path.join(__dirname, `${name}-board.png`));
    return sharp(path.join(__dirname, `${name}-board.svg`)).resize(600).png().toBuffer();
  }));
  await sharp({ create: { width: 1800, height: 567, channels: 4, background: '#FFFDF8' } }).composite(cards.map((input, i) => ({ input, left: i * 600, top: 0 }))).png().toFile(path.join(__dirname, 'signalloop-three-directions.png'));
  console.log('Rendered three logo concept boards and comparison.');
})().catch(error => { console.error(error); process.exitCode = 1; });
