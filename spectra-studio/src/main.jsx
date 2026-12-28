import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

import './styles/variables.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/buttons.css';
import './styles/sidebar.css';
import './styles/library.css';
import './styles/waveform.css';
import './styles/overlays.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
