const fs = require('fs');
const html = fs.readFileSync('dom.html', 'utf8');

const regex = /<section[^>]*class=[\"']home intro[\"'][^>]*>([\s\S]*?)<\/section>/;
const match = html.match(regex);
if(match) console.log(match[0]);
else console.log('not found');
