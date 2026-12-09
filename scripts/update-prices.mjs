import fs from 'node:fs/promises';
import path from 'node:path';

const COIN_IDS = {
  BTC: 'bitcoin',
  LTC: 'litecoin',
  BNB: 'binancecoin',
  POL: 'polygon-ecosystem-token',
  XRP: 'ripple',
  DOGE: 'dogecoin',
  ETH: 'ethereum',
  TRX: 'tron',
  SOL: 'solana',
  ALGO: 'algorand',
  USDT: 'tether',
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWithBackoff(url, { retries = 3, baseDelayMs = 1500, headers = {} } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, { headers });
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} (não retentável)`);
      }
      return await res.json();
    } catch (err) {
      lastError = err;
      if (attempt < retries) {
        const wait = baseDelayMs * Math.pow(2, attempt) + Math.floor(Math.random() * 400);
        console.warn(`Tentativa ${attempt + 1} falhou (${err.message}). Aguardando ${wait}ms...`);
        await sleep(wait);
      }
    }
  }
  throw lastError;
}

async function fromCoinGecko() {
  const ids = Object.values(COIN_IDS).join(',');
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd,brl`;
  const data = await fetchWithBackoff(url);
  const prices = {};
  for (const [symbol, id] of Object.entries(COIN_IDS)) {
    if (data[id]?.usd) {
      prices[symbol] = { usd: data[id].usd, brl: data[id].brl };
    }
  }
  if (!Object.keys(prices).length) throw new Error('CoinGecko retornou vazio');
  return prices;
}

async function fromCryptoCompare() {
  const symbols = Object.keys(COIN_IDS).map((s) => (s === 'POL' ? 'POL,MATIC' : s)).join(',');
  const apiKey = process.env.CRYPTOCOMPARE_API_KEY ? `&api_key=${process.env.CRYPTOCOMPARE_API_KEY}` : '';
  const url = `https://min-api.cryptocompare.com/data/pricemulti?fsyms=${symbols}&tsyms=USD,BRL${apiKey}`;
  const data = await fetchWithBackoff(url);
  if (data.Response === 'Error') throw new Error(data.Message);

  const prices = {};
  for (const symbol of Object.keys(COIN_IDS)) {
    const key = symbol === 'POL' && !data.POL && data.MATIC ? 'MATIC' : symbol;
    if (data[key]?.USD) {
      prices[symbol] = { usd: data[key].USD, brl: data[key].BRL };
    }
  }
  if (!Object.keys(prices).length) throw new Error('CryptoCompare retornou vazio');
  return prices;
}

async function fromBinance() {
  const data = await fetchWithBackoff('https://api.binance.com/api/v3/ticker/price');
  const map = Object.fromEntries(data.map((item) => [item.symbol, parseFloat(item.price)]));
  const usdToBrl = map.BTCUSDT && map.BTCBRL ? map.BTCBRL / map.BTCUSDT : 5.0;

  const prices = {};
  for (const symbol of Object.keys(COIN_IDS)) {
    if (symbol === 'USDT') {
      prices[symbol] = { usd: 1.0, brl: usdToBrl };
      continue;
    }
    const pair = symbol === 'POL' && !map[`${symbol}USDT`] ? 'MATICUSDT' : `${symbol}USDT`;
    if (map[pair]) {
      prices[symbol] = { usd: map[pair], brl: map[pair] * usdToBrl };
    }
  }
  if (!Object.keys(prices).length) throw new Error('Binance retornou vazio');
  return prices;
}

async function run() {
  const providers = [
    { name: 'CoinGecko', fn: fromCoinGecko },
    { name: 'CryptoCompare', fn: fromCryptoCompare },
    { name: 'Binance', fn: fromBinance },
  ];

  let prices = null;
  let source = null;

  for (const provider of providers) {
    try {
      prices = await provider.fn();
      source = provider.name;
      break;
    } catch (err) {
      console.warn(`Fonte ${provider.name} falhou: ${err.message}`);
    }
  }

  if (!prices) {
    throw new Error('Todas as fontes de cotação falharam após backoff.');
  }

  const output = {
    updatedAt: new Date().toISOString(),
    source,
    prices,
  };

  const outPath = path.resolve('public/prices.json');
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log(`Cotações atualizadas via ${source} em ${outPath}`);
}

run();
