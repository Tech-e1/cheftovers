import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './globals.css'

// Make sure the root element exists
const rootElement = document.getElementById('root');
if (!rootElement) {
  const newRootElement = document.createElement('div');
  newRootElement.id = 'root';
  document.body.appendChild(newRootElement);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)