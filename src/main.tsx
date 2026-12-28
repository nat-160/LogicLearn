import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@xyflow/react/dist/style.css';
import './styles/themes.css';
import './styles/app.css';
import { App } from './app/App';
import { ErrorBoundary } from './app/ErrorBoundary';
import { startApplyingPreferences } from './settings/display';
import { checkStorage } from './storage/storage';

// Apply the student's theme, font and language before the first render (no flash).
startApplyingPreferences();

// Find out now whether this browser will save, not after the student has done some work.
checkStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Each page has its own boundary (App.tsx); this one is for everything around them. */}
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
