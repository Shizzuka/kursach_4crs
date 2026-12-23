/**
 * Нагрузочное тестирование REST API LexiForge.
 * Использование:
 *   npm run test:load
 *   LOAD_TEST_URL=http://127.0.0.1:3000 LOAD_TEST_REQUESTS=1000 LOAD_TEST_CONCURRENCY=50 npm run test:load
 */
const BASE_URL = (process.env.LOAD_TEST_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '');
const TOTAL_REQUESTS = Math.max(10, Number(process.env.LOAD_TEST_REQUESTS || 1000));
const CONCURRENCY = Math.max(1, Number(process.env.LOAD_TEST_CONCURRENCY || 50));

interface BenchmarkResult {
  label: string;
  total: number;
  ok: number;
  errors: number;
  rps: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Number(sorted[idx].toFixed(2));
}

async function runBenchmark(
  label: string,
  path: string,
  token: string,
  total: number,
  concurrency: number
): Promise<BenchmarkResult> {
  const latencies: number[] = [];
  let ok = 0;
  let errors = 0;
  let cursor = 0;

  const startedAt = performance.now();

  const worker = async () => {
    while (cursor < total) {
      cursor += 1;
      const reqStart = performance.now();
      try {
        const res = await fetch(`${BASE_URL}${path}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Requested-With': 'XMLHttpRequest',
          },
        });
        await res.arrayBuffer();
        const elapsed = performance.now() - reqStart;
        latencies.push(elapsed);
        if (res.status === 200) ok += 1;
        else errors += 1;
      } catch {
        errors += 1;
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(concurrency, total) }, () => worker()));
  const durationSec = Math.max(0.001, (performance.now() - startedAt) / 1000);
  latencies.sort((a, b) => a - b);

  return {
    label,
    total,
    ok,
    errors,
    rps: Number((total / durationSec).toFixed(1)),
    p50Ms: percentile(latencies, 50),
    p95Ms: percentile(latencies, 95),
    p99Ms: percentile(latencies, 99),
  };
}

async function main(): Promise<void> {
  const health = await fetch(`${BASE_URL}/api/health`);
  if (!health.ok) {
    throw new Error(`Сервер недоступен: ${BASE_URL}/api/health (${health.status})`);
  }

  const stamp = Date.now();
  const username = `loadtest_${stamp}`;
  const email = `${username}@example.test`;
  const password = `LoadTestPass_${stamp}!`;

  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({
      username,
      email,
      password,
      displayName: 'Load Test',
      targetLanguage: 'en',
    }),
  });
  const regData = (await regRes.json()) as { token?: string; error?: string };
  if (!regRes.ok || !regData.token) {
    throw new Error(`Не удалось создать тестового пользователя: ${regData.error || regRes.status}`);
  }
  const token = regData.token;

  console.log(
    `\nLexiForge load test → ${BASE_URL} (requests=${TOTAL_REQUESTS}, concurrency=${CONCURRENCY})\n`
  );

  const results: BenchmarkResult[] = [
    await runBenchmark(
      'GET /api/dictionary?language=en',
      '/api/dictionary?language=en',
      token,
      TOTAL_REQUESTS,
      CONCURRENCY
    ),
    await runBenchmark(
      'GET /api/catalog?language=en&page=1&limit=30',
      '/api/catalog?language=en&page=1&limit=30',
      token,
      TOTAL_REQUESTS,
      CONCURRENCY
    ),
    await runBenchmark(
      'GET /api/catalog?language=en (cached full)',
      '/api/catalog?language=en',
      token,
      TOTAL_REQUESTS,
      CONCURRENCY
    ),
  ];

  console.table(results);
}

main().catch((err) => {
  console.error('Ошибка нагрузочного теста:', err);
  process.exit(1);
});
