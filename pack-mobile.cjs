// Run "node pack-mobile.cjs" after editing the game to refresh the offline copy.
const fs = require('node:fs');
const path = require('node:path');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(__dirname, file), encoding);

const bundle = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)" \/>/g, (_, file) => {
    const css = read(file).replace(/url\('([^']+\.jpg)'\)/g,
      (_, image) => "url('data:image/jpeg;base64," + read(image, 'base64') + "')");
    return '<style>\n' + css + '\n</style>';
  })
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
    const license = file === 'vendor/three.min.js' ? '/*\n' + read('vendor/LICENSE') + '\n*/\n' : '';
    return '<script>\n' + license + read(file).replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });
fs.writeFileSync(path.join(__dirname, 'ApexNitro-Mobile.html'), bundle);

