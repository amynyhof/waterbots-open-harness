import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import { installAgentColours } from './lib/agentColours';
import { beforeSend } from './lib/analytics';
import { watchViewport } from './lib/phone';
/* Core's own sheets first, so this site's rules after them win where the two meet: the shell's one width rule and the one chat's look
   (core 0.7.3). The fonts, DM Sans and DM Mono, are loaded by index.html: core ships no font file. */
import '@waterbots/core/base.css';
import '@waterbots/core/heroChat.css';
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
