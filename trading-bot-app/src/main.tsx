import React from 'react';
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // ensure global CSS variables are loaded
import App from './App'
import { BrowserRouter } from 'react-router-dom' // added

// Add a global fetch wrapper to attach Authorization header if accessToken exists
const originalFetch = window.fetch;
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const token = sessionStorage.getItem('accessToken'); // renamed
  const nextInit: RequestInit = { ...init };

  const headers = new Headers(nextInit.headers || (typeof input !== 'string' && (input as Request)?.headers) || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  nextInit.headers = headers;

  return originalFetch(input, nextInit);
};

const container = document.getElementById('root')

if (!container) {
  throw new Error("Root container not found")
}

createRoot(container!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
