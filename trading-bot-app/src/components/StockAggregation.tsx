import { authenticatedFetch } from '../api';

export interface StockBar {
	c: number;  // close
	h: number;  // high
	l: number;  // low
	n: number;  // number of trades
	o: number;  // open
	t: string;  // timestamp
	v: number;  // volume
	vw: number; // volume-weighted price
}


export type TimeFrame = '1Min' | '5Min' | '15Min' | '1Hour';

export const tickers: string[] = ['AAPL', 'GOOG', 'MSFT', 'AMZN', 'NVDA', 'META'];

interface StockAggregationResponse {
	bars: {
		[key: string]: StockBar[];  // key = stock symbol, value = array of bars
	};
	next_page_token: string | null;
}

export type StockDataResponse = {
	bars: { [symbol: string]: StockBar[] };
	next_page_token: string | null;
};

export interface StockAggregationRequest {
	symbols: string;              // Comma-separated list e.g. "AAPL,MSFT"
	timeframe: string;            // e.g. "5Min"
	start: string;                // RFC-3339 or YYYY-MM-DD
	end: string;                  // RFC-3339 or YYYY-MM-DD
	limit?: number;               // default 1000
	adjustment?: string;          // e.g. "raw"
	asof?: string | null;         // YYYY-MM-DD
	feed?: string;                // e.g. "sip"
	currency?: string;            // e.g. "USD"
	page_token?: string | null;   // pagination token
	sort?: string;                // "asc" or "desc"
}

const API_BASE = '/api';

function toIso(dt: string | Date): string {
	if (typeof dt === 'string') return dt; // assume already ISO
	return dt.toISOString();
}

function normalizeRequest(partial: Partial<StockAggregationRequest>): StockAggregationRequest {
	return {
		symbols: partial.symbols ?? 'AAPL',
		timeframe: partial.timeframe ?? '5Min',
		start: partial.start ?? toIso(new Date(Date.now() - 24 * 60 * 60 * 1000)),
		end: partial.end ?? toIso(new Date()),
		limit: partial.limit ?? 1000,
		adjustment: partial.adjustment ?? 'raw',
		asof: partial.asof ?? null,
		feed: partial.feed ?? 'sip',
		currency: partial.currency ?? 'USD',
		page_token: partial.page_token ?? null,
		sort: partial.sort ?? 'asc',
	};
}

function buildQuery(req: StockAggregationRequest): string {
	const params = new URLSearchParams({
		symbols: req.symbols,
		timeframe: req.timeframe,
		start: req.start ?? '',
		end: req.end ?? '',
		limit: String(req.limit ?? 1000),
		adjustment: req.adjustment ?? 'raw',
		feed: req.feed ?? 'sip',
		currency: req.currency ?? 'USD',
		sort: req.sort ?? 'asc',
	});
	if (req.asof) params.set('asof', req.asof);
	if (req.page_token) params.set('page_token', req.page_token);
	return params.toString();
}

/**
 * GET variant: pass parameters via query string
 */
export async function fetchStockDataGet(): Promise<StockDataResponse> {
	const response = await authenticatedFetch(`${API_BASE}/HistoricalBars/Get`);
	if (!response.ok) throw new Error('Failed to fetch stock data (GET)');
	return await response.json();
}

/**
 * POST variant: send JSON body to /Request
 */
export async function fetchStockDataPost(req: Partial<StockAggregationRequest> = {}): Promise<StockBar[]> {
	const payload = normalizeRequest(req);
	const response = await authenticatedFetch(`${API_BASE}/HistoricalBars/Request`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(payload),
	});
	if (!response.ok) throw new Error('Failed to fetch stock data (POST) + ' + response.statusText);
	return await response.json();
}
