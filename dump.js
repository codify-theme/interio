const https = require('https');
const fs = require('fs');
https.get('https://11tanjung.com/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const introStart = data.indexOf('<section class="home intro"');
    const introEnd = data.indexOf('</section>', introStart) + 10;
    const expStart = data.indexOf('<section class="home explanation"');
    const expEnd = data.indexOf('</section>', expStart) + 10;
    
    fs.writeFileSync('dom_dump.txt', data.slice(introStart, introEnd) + '\n\n\n' + data.slice(expStart, expEnd));
    console.log('Dumped');
  });
});
