import React from 'react';

export type AccountDetails = {
	buyingPower: number;
	accountNumber: string;
};

type Props = {
	account: AccountDetails;
};

const AccountInfo: React.FC<Props> = ({ account }) => {
	return (
	<div className="account-info">
		<h3 className="account-title">Account Overview</h3>
		<div className="field">
			<span className="label">Account Number:</span>
			<span className="value">{account.accountNumber}</span>
		</div>
		<div className="field">
			<span className="label">Buying Power:</span>
			<span className="value">
				{Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(account.buyingPower)}
			</span>
		</div>
	</div>
	);
};

export async function fetchAccountDetails(): Promise<AccountDetails> {
	const response = await fetch('https://192.168.1.100:8081/AccountDetails');
	if (!response.ok) {
		throw new Error('Failed to fetch account details');
	}
	const data = await response.json();
	return {
		buyingPower: data.buying_power,
		accountNumber: data.account_number,
	};
}

export default AccountInfo;
