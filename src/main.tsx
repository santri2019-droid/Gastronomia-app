import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Handle Google Sheets OAuth redirect popup interception
if (window.opener && window.location.hash) {
  const hash = window.location.hash.substring(1);
  const params = new URLSearchParams(hash);
  const token = params.get('access_token');
  const state = params.get('state');
  if (token && state === 'sheets_auth') {
    window.opener.postMessage({ type: 'GOOGLE_SHEETS_AUTH_SUCCESS', token }, '*');
    document.body.innerHTML = `
      <div style="font-family: sans-serif; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; background: #141312; color: #10b981; text-align: center; padding: 20px;">
        <h2 style="margin-bottom: 10px;">¡Autenticación Exitosa!</h2>
        <p style="color: #a39b94; font-size: 14px;">Sincronizando con Atelier Corigliano...</p>
      </div>
    `;
    setTimeout(() => {
      window.close();
    }, 1000);
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
