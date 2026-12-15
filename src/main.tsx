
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
  const root = ReactDOM.createRoot(rootElement);
  React.startTransition(() => root.render(app));
}

void mount();
