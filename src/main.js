import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { ContragentsProvider } from './app/contragents/context/ContragentsContext';
import './style.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ContragentsProvider>
      <App />
    </ContragentsProvider>
  </StrictMode>,
);
