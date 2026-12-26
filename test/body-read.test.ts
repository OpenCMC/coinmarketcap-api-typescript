import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { CoinMarketCap, APIConnectionError, APITimeoutError } from '../src/index';

const okBody = JSON.stringify({ status: { error_code: 0, error_message: null }, data: { ok: true } });

let server: http.Server | undefined;

/** Serves each request with `handler(attempt, res)`; attempts count from 1. */
async function serve(handler: (attempt: number, res: http.ServerResponse) => void) {
  const seen = { requests: 0 };
  server = http.createServer((_req, res) => handler(++seen.requests, res));
  await new Promise<void>((resolve) => server!.listen(0, '127.0.0.1', resolve));
  return { seen, baseUrl: `http://127.0.0.1:${(server.address() as AddressInfo).port}` };
}

/** Sends the headers and half of the body, then nothing more. */
function sendPartial(res: http.ServerResponse) {
  res.writeHead(200, { 'content-type': 'application/json', 'content-length': String(okBody.length) });
  res.write(okBody.slice(0, 10));
}

function sendOk(res: http.ServerResponse) {
  res.writeHead(200, { 'content-type': 'application/json' });
  res.end(okBody);
}

afterEach(() => {
  server?.closeAllConnections();
  server?.close();
  server = undefined;
});

describe('retry fetch — failures while reading the response body', () => {
  it('times out when the body stalls after the headers', { timeout: 5000 }, async () => {
    const { seen, baseUrl } = await serve((_n, res) => sendPartial(res));
    const cmc = new CoinMarketCap({ apiKey: 'k', baseUrl, timeout: 50, maxRetries: 1 });

    await assert.rejects(cmc.api.globalMetrics.quotesLatest({ throwOnError: true }), APITimeoutError);
    assert.equal(seen.requests, 2, 'a stalled body is retried like any other timeout');
  });

  it('retries when the connection drops mid-body', { timeout: 5000 }, async () => {
    const { seen, baseUrl } = await serve((n, res) => {
      if (n > 1) return sendOk(res);
      sendPartial(res);
      setTimeout(() => res.destroy(), 10);
    });
    const cmc = new CoinMarketCap({ apiKey: 'k', baseUrl, maxRetries: 1 });

    const { data } = await cmc.api.globalMetrics.quotesLatest({ throwOnError: true });
    assert.deepEqual((data as { data: unknown }).data, { ok: true });
    assert.equal(seen.requests, 2);
  });

  it('returns a typed error when the body keeps dropping', { timeout: 5000 }, async () => {
    const { baseUrl } = await serve((_n, res) => {
      sendPartial(res);
      setTimeout(() => res.destroy(), 10);
    });
    const cmc = new CoinMarketCap({ apiKey: 'k', baseUrl, maxRetries: 0 });

    const { error } = await cmc.api.globalMetrics.quotesLatest({});
    assert(error instanceof APIConnectionError);
  });

  it('honours caller cancellation mid-body without retrying', { timeout: 5000 }, async () => {
    const controller = new AbortController();
    const { seen, baseUrl } = await serve((_n, res) => {
      sendPartial(res);
      setTimeout(() => controller.abort(), 20);
    });
    const cmc = new CoinMarketCap({ apiKey: 'k', baseUrl, maxRetries: 2 });

    await assert.rejects(
      cmc.api.globalMetrics.quotesLatest({ signal: controller.signal, throwOnError: true }),
      (error: unknown) => error instanceof DOMException && error.name === 'AbortError',
    );
    assert.equal(seen.requests, 1);
  });

  it('keeps the status, headers and url of the buffered response', async () => {
    const { baseUrl } = await serve((_n, res) => sendOk(res));
    const cmc = new CoinMarketCap({ apiKey: 'k', baseUrl });

    const { response } = await cmc.api.globalMetrics.quotesLatest({ throwOnError: true });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'application/json');
    assert.ok(response.url.startsWith(baseUrl));
  });
});
