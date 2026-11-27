const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const source = readFileSync(require.resolve('../service.js'), 'utf8');
const html = readFileSync(require.resolve('../app/index.html'), 'utf8');
const buttons = Array.from(html.matchAll(/\bdata-app="([^"]+)"/g), match => match[1]);
const launches = [];
const fallbacks = [];
let replyStatus = 200;
let handler;
const http = {
  createServer(fn) {
    handler = fn;
    return { on() {}, listen() {} };
  },
  request(options, receive) {
    launches.push(options);
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.end = () => {
      const reply = new EventEmitter();
      reply.statusCode = replyStatus;
      receive(reply);
      reply.emit('end');
    };
    return req;
  }
};
const modules = { http, url: require('node:url'), fs: { readFileSync: () => '', readdirSync: () => [] } };
vm.runInNewContext(source, {
  require: name => modules[name], process: {},
  tizen: { application: { launch(id, ok) { fallbacks.push(id); ok(); } } }
});
function request(path, remoteAddress = '127.0.0.1', origin = 'http://localhost:8081') {
  let status;
  handler({ url: path, headers: { host: 'localhost:8093', origin }, connection: { remoteAddress } },
          { writeHead(code) { status = code; }, setHeader() {}, end() {} });
  return status;
}

assert.equal(buttons.length, 4);
for (const id of buttons) {
  assert.equal(request('/launch?id=' + id), 200);
  assert.equal(launches.at(-1).path, '/api/v2/applications/' + id);
}
assert.equal(fallbacks.length, 0);
replyStatus = 503;
assert.equal(request('/launch?id=' + buttons[0]), 200);
assert.deepEqual(fallbacks, [buttons[0]]);
assert.equal(request('/launch?id=unlisted'), 404);
assert.equal(request('/launch?id=' + buttons[0], '127.0.0.1', 'https://example.test'), 403);
assert.equal(launches.length, 5);
for (const address of ['192.168.10.62', '::ffff:192.168.10.62']) assert.equal(request('/diag', address), 200);
for (let last = 1; last < 255; last++) {
  const peer = '192.168.10.' + last;
  assert.equal(request('/diag', peer), last === 62 ? 200 : 403);
}
assert.equal(request('/diag', ''), 403);
