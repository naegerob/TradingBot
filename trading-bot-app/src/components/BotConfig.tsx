import React, { useState } from 'react';
import { timeFrames, TimeFrame } from './StockAggregation';

type NumericInputProps = {
	id: string;
	value: string;
	min?: number;
	step?: number;
	placeholder?: string;
	prefix?: string;
	onChange: (val: string) => void;
};

function NumericInput({ id, value, min = 0, step = 1, placeholder, prefix, onChange }: NumericInputProps) {
	const parsed = parseFloat(value);
	const decimalPlaces = step < 1 ? (step.toString().split('.')[1]?.length ?? 2) : 0;

	const adjust = (delta: number) => {
		const current = isNaN(parsed) ? min : parsed;
		const next = Math.max(min, parseFloat((current + delta).toFixed(decimalPlaces)));
		onChange(String(next));
	};

	return (
		<div className="numeric-input">
			{prefix && <span className="numeric-prefix">{prefix}</span>}
			<button type="button" className="numeric-btn" onClick={() => adjust(-step)}>−</button>
			<input
				type="number"
				id={id}
				value={value}
				min={min}
				step={step}
				placeholder={placeholder}
				onChange={(e) => onChange(e.target.value)}
			/>
			<button type="button" className="numeric-btn" onClick={() => adjust(step)}>+</button>
		</div>
	);
}

const API_BASE = '/api';

type TakeProfit = {
  limit_price: string;
};

type StopLoss = {
  stop_price: string;
  limit_price: string;
};

type BotConfig = {
  symbols: string;
  position_size: number;
  time_frame: string;
  number_samples: number;
  order_class: string;
  order_type: string;
  strategy_selection: string;
  take_profit: TakeProfit | null;
  stop_loss: StopLoss | null;
};

export async function sendBotConfig(config: BotConfig): Promise<void> {
	const response = await fetch(`${API_BASE}/Bot/Config`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(config),
	});
	if (!response.ok) {
		const detail = await response.text();
		throw new Error(detail || `Failed to send bot config (${response.status})`);
	}
}

export async function startBot(): Promise<void> {
	const response = await fetch(`${API_BASE}/Bot/Start`, {
		method: 'GET',
	});
	if (!response.ok) throw new Error(`Failed to start bot (${response.status})`);
}

export async function stopBot(): Promise<void> {
	const response = await fetch(`${API_BASE}/Bot/Stop`, {
		method: 'GET',
	});
	if (!response.ok) throw new Error(`Failed to stop bot (${response.status})`);
}

type Props = {
	symbol: string;
};

export default function BotConfig({ symbol }: Props) {
	const [positionSize, setPositionSize] = useState<string>('');
	const [numberSamples, setNumberSamples] = useState<string>('');
	const [timeFrame, setTimeFrame] = useState<TimeFrame>('1Min');
	const [orderClass, setOrderClass] = useState<string>('simple');
	const [orderType, setOrderType] = useState<string>('market');
	const [strategySelection, setStrategySelection] = useState<string>('None');
	const [takeProfit, setTakeProfit] = useState<string>(''); // still OK for input
	const [stopLossStop, setStopLossStop] = useState<string>('');
	const [stopLossLimit, setStopLossLimit] = useState<string>('');
	const [status, setStatus] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [submitting, setSubmitting] = useState(false);
	const [starting, setStarting] = useState(false);
	const [stopping, setStopping] = useState(false);

	const handleSubmit = async () => {
		setStatus(null);
		setError(null);
		setSubmitting(true);

		try {
			const botConfig: BotConfig = {
				symbols: symbol,
				position_size: parseFloat(positionSize) || 0,
				time_frame: timeFrame,
				number_samples: parseInt(numberSamples) || 0,
				order_class: orderClass,
				order_type: orderType,
				strategy_selection: strategySelection,

				take_profit: takeProfit
					? { limit_price: parseFloat(takeProfit).toFixed(2) }
					: null,

				stop_loss:
					stopLossStop && stopLossLimit
						? {
							stop_price: parseFloat(stopLossStop).toFixed(2),
							limit_price: parseFloat(stopLossLimit).toFixed(2),
						}
						: null,
			};

			console.log('Sending bot config:', botConfig);

			await sendBotConfig(botConfig);
			setStatus('Config sent successfully.');
		} catch (err: any) {
			setError(err.message || 'Failed to send config. error: ' + (err.statusText ?? ''));
		} finally {
			setSubmitting(false);
		}
	};

	const handleStartBot = async () => {
		setStatus(null);
		setError(null);
		setStarting(true);

		try {
			await startBot();
			setStatus('Bot started successfully.');
		} catch (err: any) {
			setError(err.message || 'Failed to start bot.');
		} finally {
			setStarting(false);
		}
	};

	const handleStopBot = async () => {
		setStatus(null);
		setError(null);
		setStopping(true);

		try {
			await stopBot();
			setStatus('Bot stopped successfully.');
		} catch (err: any) {
			setError(err.message || 'Failed to stop bot.');
		} finally {
			setStopping(false);
		}
	};

	return (
		<div className="config-group">
			<span className="config-group-label">Bot Config</span>
			<div className="field">
				<label htmlFor="positionSize">Position Size</label>
				<NumericInput id="positionSize" value={positionSize} min={0} step={100} prefix="$" placeholder="1000.00" onChange={setPositionSize} />
			</div>
			<div className="field">
				<label htmlFor="botTimeframe">Time Frame</label>
				<select
					id="botTimeframe"
					value={timeFrame}
					onChange={(e) => setTimeFrame(e.target.value as TimeFrame)}
				>
					{timeFrames.map(({ value, label }) => (
						<option key={value} value={value}>{label}</option>
					))}
				</select>
			</div>
			<div className="field">
				<label htmlFor="numberSamples">Number of Samples for stock data</label>
				<NumericInput id="numberSamples" value={numberSamples} min={1} step={1} placeholder="100" onChange={setNumberSamples} />
			</div>
			<div className="field">
				<label htmlFor="orderClass">Order Class</label>
				<select id="orderClass" value={orderClass} onChange={(e) => setOrderClass(e.target.value)}>
					<option value="simple">Simple</option>
					<option value="bracket">Bracket</option>
					<option value="oco">OCO</option>
					<option value="oto">OTO</option>
				</select>
			</div>
			<div className="field">
				<label htmlFor="orderType">Order Type</label>
				<select id="orderType" value={orderType} onChange={(e) => setOrderType(e.target.value)}>
					<option value="market">Market</option>
					<option value="limit">Limit</option>
					<option value="stop">Stop</option>
					<option value="stop_limit">Stop Limit</option>
					<option value="trailing_stop">Trailing Stop</option>
				</select>
			</div>
			<div className="field">
				<label htmlFor="strategy">Strategy</label>
				<select id="strategy" value={strategySelection} onChange={(e) => setStrategySelection(e.target.value)}>
					<option value="None">None</option>
					<option value="MovingAverage">Moving Average</option>
					<option value="RSI">RSI</option>
					<option value="MACD">MACD</option>
					<option value="BollingerBands">Bollinger Bands</option>
				</select>
			</div>
			<div className="field">
				<label htmlFor="takeProfit">Take Profit</label>
				<NumericInput id="takeProfit" value={takeProfit} min={0} step={0.5} prefix="$" placeholder="5.00" onChange={setTakeProfit} />
			</div>
			<div className="field">
				<label htmlFor="stopLossLimit">Stop Loss Limit</label>
				<NumericInput id="stopLossLimit" value={stopLossLimit} min={0} step={0.5} prefix="$" placeholder="3.00" onChange={setStopLossLimit} />
			</div>
			<div className="field">
				<label htmlFor="stopLossStop">Stop Loss Stop</label>
				<NumericInput id="stopLossStop" value={stopLossStop} min={0} step={0.5} prefix="$" placeholder="3.00" onChange={setStopLossStop} />
			</div>

			<div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
				<button onClick={handleSubmit} disabled={submitting || starting || stopping}>
					{submitting ? 'Sending…' : 'Send Config'}
				</button>
				<button onClick={handleStartBot} disabled={submitting || starting || stopping}>
					{starting ? 'Starting…' : 'Start Bot'}
				</button>
				<button onClick={handleStopBot} disabled={submitting || starting || stopping}>
					{stopping ? 'Stopping…' : 'Stop Bot'}
				</button>
			</div>
			{status && <p className="status">{status}</p>}
			{error && <p className="status error">{error}</p>}
		</div>
	);
}
