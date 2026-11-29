import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import { installAgentColours } from './lib/agentColours';
import { beforeSend } from './lib/analytics';
import { watchViewport } from './lib/phone';
import './styles/base.css';

/* The five agents' colours, from core's list, before anything is drawn (src/lib/agentColours.ts). */
installAgentColours();
watchViewport();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* Cookie-free page views, the path only (src/lib/analytics.ts). */}
    <Analytics beforeSend={beforeSend} />
  </StrictMode>
);
