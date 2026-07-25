const Jimp = require('jimp');

async function removeWhiteBackground() {
  try {
    const image = await Jimp.read('logo.jpg');
    
    // Set white and near-white pixels to transparent
    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
      const red   = this.bitmap.data[idx + 0];
      const green = this.bitmap.data[idx + 1];
      const blue  = this.bitmap.data[idx + 2];
      
      // If color is near white
      if (red > 230 && green > 230 && blue > 230) {
        this.bitmap.data[idx + 3] = 0; // alpha to 0 (transparent)
      }
    });

    await image.writeAsync('logo.png');
    console.log('Successfully saved to logo.png');
  } catch (err) {
    console.error('Error removing background:', err);
    process.exit(1);
  }
}

removeWhiteBackground();
