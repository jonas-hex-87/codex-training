const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');
const test = require('node:test');

let serverProcess;
let baseUrl;

function getOpenPort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function waitForServerReady(processToWatch) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Backend did not start before the test timeout.'));
    }, 5000);

    processToWatch.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('ToDo backend listening')) {
        clearTimeout(timeout);
        resolve();
      }
    });

    processToWatch.stderr.on('data', (chunk) => {
      reject(new Error(chunk.toString()));
    });
  });
}

function request(method, pathname, body) {
  const url = new URL(pathname, baseUrl);
  const payload = body ? JSON.stringify(body) : undefined;

  return new Promise((resolve, reject) => {
    const req = http.request(
      url,
      {
        method,
        headers: payload
          ? {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload)
            }
          : undefined
      },
      (res) => {
        let rawBody = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          rawBody += chunk;
        });
        res.on('end', () => {
          const parsedBody = rawBody ? JSON.parse(rawBody) : null;
          resolve({ status: res.statusCode, body: parsedBody });
        });
      }
    );

    req.on('error', reject);

    if (payload) {
      req.write(payload);
    }

    req.end();
  });
}

test.before(async () => {
  const port = await getOpenPort();
  baseUrl = `http://127.0.0.1:${port}`;
  const entrypoint = path.join(__dirname, '..', 'src', 'index.js');

  serverProcess = spawn(process.execPath, [entrypoint], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  await waitForServerReady(serverProcess);
});

test.after(() => {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill();
  }
});

test('GET /tasks returns an empty JSON array before tasks are created', async () => {
  const response = await request('GET', '/tasks');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, []);
});

test('POST /tasks rejects missing, empty, and whitespace-only titles', async () => {
  const invalidPayloads = [{}, { title: '' }, { title: '   ' }];

  for (const payload of invalidPayloads) {
    const response = await request('POST', '/tasks', payload);

    assert.equal(response.status, 400);
    assert.deepEqual(response.body, { error: 'Task title is required.' });
  }

  const tasksResponse = await request('GET', '/tasks');
  assert.deepEqual(tasksResponse.body, []);
});

test('POST /tasks creates a normalized task from a valid payload', async () => {
  const response = await request('POST', '/tasks', {
    title: '  Buy notebooks  ',
    due: '2026-04-20',
    notes: '  For class  '
  });

  assert.equal(response.status, 201);
  assert.match(response.body.id, /^[0-9a-f-]{36}$/);
  assert.equal(response.body.title, 'Buy notebooks');
  assert.equal(response.body.due, '2026-04-20');
  assert.equal(response.body.notes, 'For class');
  assert.equal(response.body.completed, false);
  assert.doesNotThrow(() => new Date(response.body.createdAt).toISOString());

  const tasksResponse = await request('GET', '/tasks');
  assert.equal(tasksResponse.body[0].id, response.body.id);
});

test('PATCH /tasks/:id/complete toggles completion on and off', async () => {
  const created = await request('POST', '/tasks', { title: 'Toggle task' });

  const completed = await request('PATCH', `/tasks/${created.body.id}/complete`);
  assert.equal(completed.status, 200);
  assert.equal(completed.body.completed, true);

  const reopened = await request('PATCH', `/tasks/${created.body.id}/complete`);
  assert.equal(reopened.status, 200);
  assert.equal(reopened.body.completed, false);
});

test('PATCH /tasks/:id/complete returns 404 for unknown tasks', async () => {
  const response = await request('PATCH', '/tasks/missing-task-id/complete');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Task not found.' });
});
