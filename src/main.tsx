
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

// Keep the prerendered page visible until its route can render immediately.
async function mount() {
  if (rootElement.hasChildNodes()) {
    try {
      await App.preloadPage(window.location.pathname);
    } catch (error) {
      // Keep static content and links available if the route chunk fails.
      console.error('Unable to load the page', error);
      return;
    }
  }
  // Lets route styles skip entrances the visitor already saw in the server HTML. Set here, not before the
  // await above: earlier it would cut a running CSS entrance halfway.
  if (rootElement.hasChildNodes()) document.documentElement.setAttribute('data-prerendered', '');
  const root = ReactDOM.createRoot(rootElement);
  React.startTransition(() => root.render(app));
}

void mount();
