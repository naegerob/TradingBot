import React, { useState, useEffect } from 'react';
import './App.css';
import AccountInfo from './components/AccountInfo';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { StockBar, fetchStockDataPost, tickers, TimeFrame } from './components/StockAggregation';
import { fetchAccountDetails, AccountDetails } from './components/AccountInfo';
import { RequireAuth, logout } from './components/LoginForm';
import BotConfig from './components/BotConfig';


function App() {
	const [symbol, setSymbol] = useState<string>('AAPL');
	const [start, setStart] = useState<string>('');
	const [end, setEnd] = useState<string>('');
	const [timeFrame, setTimeFrame] = useState<TimeFrame>('1Min');
	const [stockData, setStockData] = useState<StockBar[]>([]);
	const [account, setAccount] = useState<AccountDetails | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState<boolean>(false);
	const [isRealMoney, setIsRealMoney] = useState<boolean>(false);
	const [, setAuthVersion] = useState(0); // bump to re-render after logout

	const handleFetchData = async () => {
		setLoading(true);
		setError(null);
		try {
				const startIso = start ? new Date(start).toISOString() : undefined;
				const endIso = end ? new Date(end).toISOString() : undefined;

				const symbols = symbol; // single for now; could allow multi later
				console.log('Fetching stock data with params:', { symbols, timeFrame, start: startIso, end: endIso });
				const bars = await fetchStockDataPost({
					symbols,
					timeframe: timeFrame,
					start: startIso ?? '',
					end: endIso ?? '',
				});
				console.log('POST response:', bars);
				setStockData(bars);
		} catch (err: any) {
			setError(`${err.message}: Could not load stock data.`);
		} finally {
			setLoading(false);
		}
	};

	const handleFetchAccount = async () => {
		setLoading(true);
		setError(null);
		try {
			const account = await fetchAccountDetails();
			setAccount(account);
		} catch (err) {
			setError('Could not load account details.');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		handleFetchAccount().catch(() => {});
	}, []);

	return (
		<RequireAuth>
			<div className={`app-wrapper ${isRealMoney ? 'real-theme' : 'demo-theme'}`}>
				<div className="app-container">
					<div className="top-bar">
						<h1 className="title">TradingBot</h1>
						<label className="switch">
							<input
							type="checkbox"
							checked={isRealMoney}
							onChange={() => setIsRealMoney(!isRealMoney)}
							/>
							<span className="slider" />
							<span className="switch-label">
							{isRealMoney ? 'Real Money' : 'Demo Mode'}
							</span>
						</label>
					</div>

					<div className="layout-main">
						<aside className="settings-bar card">
							<button
								onClick={() => {
									logout();
									setAuthVersion(v => v + 1);
								}}
							>
								Logout
							</button>
							<button onClick={handleFetchData}>Load Stock Data</button>
							<button onClick={handleFetchAccount}>Refresh</button>

						{/* Symbol selector (shared) */}
						<div className="field">
							<label htmlFor="symbol">Stock Symbol</label>
							<select
								id="symbol"
								value={symbol}
								onChange={(e) => setSymbol(e.target.value)}
							>
								{tickers.map(t => <option key={t} value={t}>{t}</option>)}
							</select>
						</div>

						{/* Chart range + timeframe grouped */}
						<div className="config-group">
							<span className="config-group-label">Chart Range</span>
							<div className="field">
								<label htmlFor="start">Start</label>
								<input
									type="datetime-local"
									id="start"
									value={start}
									onChange={(e) => setStart(e.target.value)}
								/>
							</div>
							<div className="field">
								<label htmlFor="end">End</label>
								<input
									type="datetime-local"
									id="end"
									value={end}
									onChange={(e) => setEnd(e.target.value)}
								/>
							</div>
							<div className="field">
								<label htmlFor="timeframe">Time Frame</label>
								<select
									id="timeframe"
									value={timeFrame}
									onChange={(e) => setTimeFrame(e.target.value as TimeFrame)}
								>
									<option value="1Min">1 Minute</option>
									<option value="2Min">2 Minutes</option>
									<option value="5Min">5 Minutes</option>
									<option value="10Min">10 Minutes</option>
									<option value="15Min">15 Minutes</option>
									<option value="30Min">30 Minutes</option>
									<option value="1Hour">1 Hour</option>
									<option value="2Hour">2 Hours</option>
									<option value="4Hour">4 Hours</option>
									<option value="1Day">1 Day</option>
									<option value="1Week">1 Week</option>
									<option value="1Month">1 Month</option>
								</select>
							</div>
						</div>

						{/* Bot config grouped */}
						<BotConfig symbol={symbol} timeFrame={timeFrame} />
					</aside>

						<section className="content-area">
							{account ? (
								<div className="account-info card">
									<AccountInfo account={account} />
								</div>
							) : (
								<div className="account-info card">
									<p className="status">No account info yet. Click "Refresh".</p>
								</div>
							)}

							<div className="chart-card card">
								{loading && <p className="status">Loading data...</p>}
								{error && <p className="status error">{error}</p>}
								{!loading && !error && stockData.length === 0 && (
									<p className="status">No stock data for {symbol}. Click "Load Stock Data".</p>
								)}
								{stockData.length > 0 && (
									<div className="chart-container">
										<ResponsiveContainer width="100%" height={380}>
											<LineChart data={stockData}>
												<CartesianGrid strokeDasharray="3 3" />
												<XAxis
													dataKey="t"
													tickFormatter={(tick) =>
														new Date(tick).toLocaleTimeString('en-US', {
															hour: '2-digit',
															minute: '2-digit'
														})
													}
												/>
												<YAxis
													domain={['dataMin - 1', 'dataMax + 1']}
													tickFormatter={(val) => `$${val.toFixed(2)}`}
												/>
												<Tooltip
													labelFormatter={(val) => new Date(val).toLocaleTimeString()}
													formatter={(v: any, n: any) => [v, n === 'c' ? 'Close' : n]}
												/>
												<Line type="monotone" dataKey="c" stroke="#4da3ff" dot={false} strokeWidth={2} />
											</LineChart>
										</ResponsiveContainer>
									</div>
								)}
							</div>
						</section>
					</div>
				</div>
			</div>
		</RequireAuth>
	);
}

export default App;
