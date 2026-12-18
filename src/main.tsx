
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const rootElement = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Load the route's code before the first render, so the page renders at once and no loading screen shows.
// Prerendered HTML stays visible meanwhile; without it (the dev server), the page appears once it is ready.
async function mount() {
  try {
    await App.preloadPage(window.location.pathname);
  } catch (error) {
    console.error('Unable to load the page', error);
    // Keep static content and links available if the route chunk fails.
    if (rootElement.hasChildNodes()) return;
  }
  // Lets route styles skip entrances the visitor already saw in the server HTML. Set here, not before the
  // await above: earlier it would cut a running CSS entrance halfway.
  if (rootElement.hasChildNodes()) document.documentElement.setAttribute('data-prerendered', '');
  const root = ReactDOM.createRoot(rootElement);
  React.startTransition(() => root.render(app));
}

void mount();
