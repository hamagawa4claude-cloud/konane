// 測試用的小伺服器。不直接開 file://：搭配 addInitScript 時 localStorage 會偶發遺失
const http = require('http'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const type = { '.js': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp' };
module.exports = () => new Promise(ok => {
  const s = http.createServer((q, r) => {
    const f = path.join(root, path.normalize(q.url === '/' ? '/index.html' : q.url));
    if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.setHeader('content-type', type[path.extname(f)] || 'text/plain'); r.end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1', () => { s.unref(); ok(`http://127.0.0.1:${s.address().port}/`); });
});
