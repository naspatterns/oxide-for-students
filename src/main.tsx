import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerOffline } from './platform/offline.ts';
import { App } from './ui/App.tsx';
import './ui/styles.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
registerOffline();
