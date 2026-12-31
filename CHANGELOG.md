# Changelog

All notable changes to the `@coinmarketcap/sdk` package will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this package adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
The TypeScript and Python SDKs share one version number (see Versioning in the README).

## [Unreleased]

### Fixed

- The timeout, retries and the caller's `AbortSignal` now cover reading the response
  body, not only waiting for the headers. A body that stalled used to hang the call
  forever, and one that dropped threw an untyped `TypeError`.

## [7.0.0] - 2026-12-31

Rebuilt from the OpenAPI spec of API docs v3.1.3 (spec version `3.0.3`,
sha256 `89d7609b…1b8f`).

### Added

- Token Unlocks, available from the Startup plan:
  - `cryptocurrency.tokenUnlocksEvents`: `GET /v5/cryptocurrency/token-unlocks/events`, the
    upcoming or past unlock events of a cryptocurrency, with their size and value.
  - `cryptocurrency.tokenUnlocksSchedule`: `GET /v5/cryptocurrency/token-unlocks/schedule`, how
    many tokens are unlocked at each point in time, in total and per allocation.
- Liquidation map, for Hyperliquid markets. The two list methods work on every plan and without an
  API key:
  - `derivatives.liquidationsMapCryptocurrencyList`:
    `GET /v5/derivatives/liquidations-map/cryptocurrency/list`, the cryptocurrencies that have a map.
  - `derivatives.liquidationsMapMarketPairsList`:
    `GET /v5/derivatives/liquidations-map/market-pairs/list`, the markets that have a map.
  - `derivatives.liquidationsMapLatest`: `GET /v5/derivatives/liquidations-map/latest`, the
    liquidation levels of one cryptocurrency or one market, from the Startup plan.
- `today_change_percent` on the global metrics latest quotes.

### Changed (breaking)

- Removed `deprecated.latestListings`, `deprecated.listingsInfo`, `deprecated.networks`,
  `deprecated.pairsLatestTrade`, `deprecated.pairsLatestOHLCV` and
  `deprecated.pairsHistoricalOHLCV`, and their types.
  Their `/v4/dex/` endpoints are no longer available. For DEX data, use the token, platform and
  OHLCV methods.
- `cryptoOthers.blockchainStatisticsLatest` calls `GET /v5/blockchain/statistics/latest`
  instead of the deprecated v1 endpoint. To keep calling v1, use
  `deprecated.blockchainStatisticsLatest`.
  - It takes `crypto_id`, `slug`, `symbol` and `skip_invalid`. `id` is no longer accepted.
  - `data` is an object with a `blockchains` list, instead of a map keyed by what you asked for.
  - `id` is `crypto_id`, `total_transactions` is `num_transactions` and `pending_transactions` is
    `num_pending_transactions`. `total_blocks` is gone: v5 has `latest_block_height`.
  - `difficulty`, `tps_24h`, `block_reward_static` and the transaction counts are numbers instead of
    strings, and `reduction_rate` is `50` instead of `"50%"`.
  - `hashrate_24h` is still a string.
  - `consensus_mechanism` is `proof_of_work` or `proof_of_stake`, instead of `proof-of-work`.
  - The mining fields are null for Ethereum.
  - The response type is `BlockchainStatisticsLatestV5ResponseModel`, and all its blockchain fields
    are optional.
- `tools.postman` returns `ToolsPostmanCollectionObject` instead of `unknown`.
- `credits_left` is removed from `current_day` in the key info response. The API doesn't return it.
- `platform.token_address` is optional.
- Removed types that no method used:
  `CommonBatchRequestDto`, `CryptoOhlcvQuoteDto`, `CryptoQuoteDto`, `CryptoSnapshotDto`,
  `ExchangeBatchRequestDto`, `ExchangeQuoteDto`, `FearGreedHistoricalDto`, `FearGreedLatestDto`,
  `GlobalMetricsBatchRequestDto`, `GlobalMetricsQuoteDto`, `NextUnlockedDto`,
  `NextUnlockedDetailDto`, `OhlcvBatchRequestDto`, `SnapshotBatchQueryRequestDto`,
  `TokenEventDto`, `TokenUnlockEventDto`, `TokenUnlockInfoDto`.

### Deprecated

- The exported functions of the API's 18 deprecated endpoints are marked `@deprecated`, so editors
  and linters now flag them. They still work.

## [6.1.0] - 2026-12-10

Rebuilt from the OpenAPI spec published at
https://coinmarketcap.com/api/documentation/openapi.json (spec version `3.0.3`,
sha256 `e5614cce…c6d3`). No method is renamed or removed.

### Added

- Token Unlocks, available from the Startup plan:
  - `cryptocurrency.tokenUnlocksList`: `GET /v5/cryptocurrency/token-unlocks/list`, every
    cryptocurrency with tracked unlocks, its unlocked, locked and untracked supply and its
    next unlock.
  - `cryptocurrency.tokenUnlocksLatest`: `GET /v5/cryptocurrency/token-unlocks/latest`, the
    same data for the cryptocurrencies you ask for by `crypto_id`, `crypto_slug` or `symbol`.
  - `cryptocurrency.tokenUnlocksAllocations`: `GET /v5/cryptocurrency/token-unlocks/allocations`,
    how a cryptocurrency's supply splits between its allocations.
- `cryptocurrency.ohlcvHistorical` accepts `interval: "1m"` (1-minute candles).

## [6.0.0] - 2026-11-20

Rebuilt from the OpenAPI spec published at
https://coinmarketcap.com/api/documentation/openapi.json (spec version `3.0.3`,
sha256 `177fcc41…32ae`).

### Added

- `cryptocurrency.ohlcvHistorical` now calls `GET /v5/cryptocurrency/ohlcv/historical`
  (see Changed). Each candle is a row of 10 values: open, high, low, close, volume,
  market cap, then the open, high, low and close times.
- `realWorldAssets.quotesHistorical`: `GET /v5/real-world-assets/quotes/historical`,
  historical quotes for tokenized real-world assets.
- `Status` has `category` and `error_detail`, which some v5 endpoints return with an error.

### Changed (breaking)

- `cryptocurrency.ohlcvHistorical` calls v5 instead of the deprecated v2 endpoint. It takes
  `id` or `slug`, a required `interval` (`15m`, `1h`, `4h`, `1d`, `1w`, `1M`), `time_start`,
  `time_end`, `count` and `convert_id`; v5 rejects `symbol`, `convert`, `time_period` and
  `skip_invalid` with a `400`. The response type is `CryptocurrencyOhlcvHistoricalV5ResponseModel`.
  To keep calling v2, use `deprecated.getV2CryptocurrencyOhlcvHistorical`.
- RWA market pairs: `market_pair_quotes` is `market_pair_quote`, the name the API returns.
- Each value in the `data` map is one object, or an array of objects when you request by
  `symbol` and several assets match. This changes `cryptocurrency.quotesHistorical` (v3),
  `deprecated.cryptocurrencyQuotesHistorical` (v1), `deprecated.getV2CryptocurrencyQuotesHistorical`,
  `deprecated.cryptocurrencyOhlcvHistorical` (v1) and `deprecated.getV2CryptocurrencyOhlcvHistorical`.
- `Quote.price`, `Quote.market_cap` and `cmc_rank` on v3 quotes can be `null`.
- `Status.error_code` is `number | string`: v5 endpoints send it as a string.

## [5.0.1] - 2026-10-30

Rebuilt from the OpenAPI spec published at
https://coinmarketcap.com/api/documentation/openapi.json (spec version `3.0.3`,
sha256 `3e72a1c4…17c9`). The TypeScript SDK has no code changes; it moves to 5.0.1
to keep one version with the Go and Python SDKs.

### Changed

- Doc comments follow the updated endpoint descriptions, for example which API plans
  include each endpoint.

## [5.0.0] - 2026-10-23

Rebuilt from the corrected OpenAPI spec published at
https://coinmarketcap.com/api/documentation/openapi.json (spec version `3.0.3`,
sha256 `855b21bb…3e0b`).

### Changed (breaking)

- 32 methods now type the full `{ status, data }` response body. Before, their types
  described only the inner `data`, which did not match what the API returns. Read results
  from `response.data.data`. The values at runtime are unchanged; only the types are.
  Affected: `cryptocurrency.quotesLatest`, `platform.list` and `platform.detail`, the DEX
  `token.*` methods (token, price, pools, search, trending, gainers/losers, meme, new,
  liquidity, security, swaps and batch queries), the `holder.*` methods,
  `ohlcv.klineCandles` and `ohlcv.klinePoints`, and the deprecated v4 DEX methods.
- Field names now match the API: historical quotes `volume_24hr` is `volume_24h`;
  derivatives market pairs `market_pair` is `market_pair_symbol` and `crypto_id`/`symbol`
  are `convert_id`/`convert_symbol`; RWA market pairs `market_pair_quote` is
  `market_pair_quotes`.

### Fixed

- Fields the API can return as `null` are typed as nullable, for example `platform` on
  Bitcoin in `cryptocurrency.listingsLatest`.
- DEX integer values that the API returns as strings (timestamps, counts) are typed as
  strings. `status.error_code` accepts a number or a string.
- Every endpoint uses the same `status` type.

### Added

- 146 response fields that were missing from the types, including the DeFi, stablecoin,
  derivatives and dominance fields on `globalMetrics.quotesLatest`.

## [4.0.3] - 2026-09-18

### Added

- `cmcAi` namespace for the CMC AI endpoints: `cmcAi.coinsMap` (`GET /v5/cmc-ai/coins/map`),
  `cmcAi.latest` (`GET /v5/cmc-ai/latest`) and `cmcAi.coinsLatest`
  (`GET /v5/cmc-ai/coins/latest`), with their request and response types.

## [4.0.2] - 2026-08-11

### Changed (breaking)

- `holder.s` is renamed `holder.holders`, and `token.getToken` is renamed `token.token`.

### Fixed

- Retried POST requests, which include every DEX POST endpoint, failed with "Body is
  unusable". Each retry now sends the original request body again.
- An `AbortSignal` passed by the caller now cancels the request. A cancelled request is
  not retried and rejects with the caller's `AbortError` instead of `APITimeoutError`.
- Timeouts are retried, and reject with `APITimeoutError` once the retries run out.
- A large `Retry-After` value no longer stalls a call: the wait is capped at the
  maximum retry delay.

### Added

- `api.md`, the endpoint reference, is included in the npm package.

## [4.0.1] - 2026-08-06

### Added

- Initial SDK release
- `CoinMarketCap` client class with authentication, retries, and timeout
- `init()` for quick-start global client configuration
- Typed error hierarchy (`RateLimitError`, `AuthenticationError`, etc.)
- Automatic retries with exponential backoff (respects `Retry-After`)
- Dual environment support: `pro` (authenticated) and `public` (keyless)
- `api` namespace object for grouped endpoint discovery
- Full TypeScript types for all request/response models
