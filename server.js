const http = require('http');
const fs = require('fs');
const path = require('path');
 
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
 
http.createServer((req, res) => {
  const file = req.url === '/' ? 'index.html' : req.url.slice(1).split('?')[0];
  fs.readFile(path.join(__dirname, file), (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
}).listen(5500, () => console.log('Open http://localhost:5500'));
