export function authenticatedFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
	const token = sessionStorage.getItem('accessToken');
	if (!token) {
		throw new Error('No access token found. Please sign in again.');
	}

	const headers = new Headers(init.headers);
	headers.set('Authorization', `Bearer ${token}`);
	return fetch(input, { ...init, headers });
}
