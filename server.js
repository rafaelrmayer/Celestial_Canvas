const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { validate } = require('./validation');
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/index.html', ['index.html', 'text/html']],
  ['/buraco-negro', ['buraco-negro.html', 'text/html']],
  ['/validation.js', ['validation.js', 'text/javascript']],
  ['/catalog.js', ['catalog.js', 'text/javascript']],
  ['/sky-guide.js', ['sky-guide.js', 'text/javascript']],
  ['/sw.js', ['sw.js', 'text/javascript']]
]);

http.createServer(async (request, response) => {
  const route = new URL(request.url, 'http://localhost').pathname;
  if (route === '/api/constellations/orion/validate' && request.method === 'POST') {
    const reply = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify(data));
    };
    let body = '';
    try {
      request.setEncoding('utf8');
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        body += chunk;
        if (body.length > 16384) {
          request.resume();
          return reply(413, { error: 'Pedido grande demais.' });
        }
      }
      return reply(200, validate(JSON.parse(body)?.edges));
    } catch {
      return reply(400, { error: 'Envie um objeto JSON com pares de estrelas em edges.' });
    }
  }
  if (request.method === 'GET' && assets.has(route)) {
    const [file, type] = assets.get(route);
    response.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
    fs.createReadStream(path.join(__dirname, file)).pipe(response);
    return;
  }
  response.writeHead(404).end();
}).listen(process.env.PORT || 3000);
