const https = require('https');
const fs = require('fs');
const path = require('path');

const fontsDir = path.join(__dirname, 'assets', 'fonts');
if (!fs.existsSync(fontsDir)) {
    fs.mkdirSync(fontsDir, { recursive: true });
}

https.get('https://11tanjung.com/', (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        // Find CSS files
        const cssRegex = /href=["']([^"']+\.css(\?ver=[^"']+)?)["']/g;
        let match;
        while ((match = cssRegex.exec(data)) !== null) {
            let cssUrl = match[1];
            if (cssUrl.startsWith('/')) {
                cssUrl = 'https://11tanjung.com' + cssUrl;
            }
            console.log('Fetching CSS:', cssUrl);
            
            https.get(cssUrl, (cssRes) => {
                let cssData = '';
                cssRes.on('data', chunk => cssData += chunk);
                cssRes.on('end', () => {
                    const fontRegex = /url\(['"]?([^'"\)]+\.woff2?)['"]?\)/g;
                    let fontMatch;
                    while ((fontMatch = fontRegex.exec(cssData)) !== null) {
                        let fontUrl = fontMatch[1];
                        if (fontUrl.startsWith('../')) {
                            // resolve relative to css url
                            const urlObj = new URL(cssUrl);
                            const parts = urlObj.pathname.split('/');
                            parts.pop(); // remove css filename
                            parts.pop(); // remove parent dir (e.g., /css/)
                            fontUrl = 'https://11tanjung.com' + parts.join('/') + '/' + fontUrl.replace('../', '');
                        } else if (!fontUrl.startsWith('http')) {
                             const urlObj = new URL(cssUrl);
                             const parts = urlObj.pathname.split('/');
                             parts.pop();
                             fontUrl = 'https://11tanjung.com' + parts.join('/') + '/' + fontUrl;
                        }
                        
                        console.log('Found Font:', fontUrl);
                        const fontName = path.basename(new URL(fontUrl).pathname);
                        const fontDest = path.join(fontsDir, fontName);
                        
                        if (!fs.existsSync(fontDest)) {
                            https.get(fontUrl, (fontRes) => {
                                const fileStream = fs.createWriteStream(fontDest);
                                fontRes.pipe(fileStream);
                                fontRes.on('end', () => console.log('Downloaded:', fontName));
                            }).on('error', err => console.log('Font download error:', err.message));
                        }
                    }
                });
            }).on('error', err => console.log('CSS fetch error:', err.message));
        }
    });
}).on('error', err => console.log('Main fetch error:', err.message));
