const https = require('https');
const fs = require('fs');
const path = require('path');

const dirs = ['assets', 'assets/images', 'assets/icons', 'assets/audio'];
dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, {recursive: true}); });

https.get('https://11tanjung.com/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const urls = new Set();
    const regex = /(?:src|href|url)\s*=[\s\'\"]+([^\'\"\)]+\.(?:jpg|jpeg|png|svg|mp3|woff2|webp))/gi;
    let match;
    while (match = regex.exec(data)) {
        if(match[1].startsWith('http')) {
            urls.add(match[1]);
        } else if(match[1].startsWith('//')) {
            urls.add('https:' + match[1]);
        } else {
            urls.add('https://11tanjung.com' + (match[1].startsWith('/') ? '' : '/') + match[1]);
        }
    }
    
    // Albra Light Italic font isn't directly listed in regular img/media links usually, 
    // let's try to extract font files as well if they are in css
    const fontRegex = /url\([\'\"]?(https:\/\/11tanjung.com[^\'\"\)]+\.woff2?)[\'\"]?\)/gi;
    while (match = fontRegex.exec(data)) { urls.add(match[1]); }
    
    Array.from(urls).forEach(url => {
        const filename = path.basename(new URL(url).pathname);
        let destFolder = 'assets/images';
        if (filename.endsWith('.svg')) destFolder = 'assets/icons';
        else if (filename.endsWith('.mp3')) destFolder = 'assets/audio';
        else if (filename.endsWith('.woff') || filename.endsWith('.woff2')) destFolder = 'assets/fonts';
        
        if (!fs.existsSync(destFolder)) fs.mkdirSync(destFolder, {recursive: true});
        
        const dest = path.join(__dirname, destFolder, filename);
        https.get(url, (fileRes) => {
            const fileStream = fs.createWriteStream(dest);
            fileRes.pipe(fileStream);
            fileStream.on('finish', () => {
                fileStream.close();
                console.log(`Downloaded: ${filename}`);
            });
        }).on('error', err => console.error(`Error downloading ${url}:`, err.message));
    });
  });
}).on('error', err => console.log('Error:', err.message));
