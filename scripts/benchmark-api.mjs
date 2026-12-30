const baseUrl = (process.env.BENCHMARK_API_URL ?? 'http://127.0.0.1:8080/api').replace(/\/$/, '');
const sampleCount = Number(process.env.BENCHMARK_REQUESTS ?? 10);

if (!Number.isInteger(sampleCount) || sampleCount < 5 || sampleCount > 200) {
  throw new Error('BENCHMARK_REQUESTS must be an integer from 5 to 200.');
}

async function request(path, init) {
  const startedAt = performance.now();
  const response = await fetch(`${baseUrl}${path}`, init);
  const durationMs = performance.now() - startedAt;
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${init?.method ?? 'GET'} ${path} returned ${response.status}: ${text}`);
  }
  await response.arrayBuffer();
  return durationMs;
}

function percentile(sorted, percent) {
  const index = Math.max(0, Math.ceil((percent / 100) * sorted.length) - 1);
  return Number(sorted[index].toFixed(2));
}

async function measure(name, createRequest) {
  const durations = [];
  const startedAt = performance.now();
  for (let index = 0; index < sampleCount; index += 1) {
    durations.push(await createRequest(index));
  }
  const elapsedSeconds = (performance.now() - startedAt) / 1000;
  const sorted = [...durations].sort((left, right) => left - right);
  return {
    endpoint: name,
    requests: sampleCount,
    concurrency: 1,
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    p99Ms: percentile(sorted, 99),
    throughputRequestsPerSecond: Number((sampleCount / elapsedSeconds).toFixed(2)),
    wallTimeSeconds: Number(elapsedSeconds.toFixed(2)),
  };
}

for (let warmup = 0; warmup < 3; warmup += 1) await request('/projects');

const runId = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
const results = [];
results.push(await measure('GET /api/projects', () => request('/projects')));
results.push(await measure('POST /api/projects', (index) => request('/projects', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    name: `uniflow-perf-baseline-${runId}-${index + 1}`,
    description: 'Registro temporal creado por scripts/benchmark-api.mjs',
  }),
})));

process.stdout.write(`${JSON.stringify({
  measuredAt: new Date().toISOString(),
  baseUrl,
  method: 'sequential, warm HTTP connection after three GET warmups',
  sampleCount,
  results,
  cleanupHint: `DELETE FROM projects.projects WHERE name LIKE 'uniflow-perf-baseline-${runId}-%';`,
}, null, 2)}\n`);
