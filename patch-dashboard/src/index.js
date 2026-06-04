import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';
import "./index.css";
import Clients from "./pages/Clients";
import LogsPage from './pages/LogsPage';
import PatchRepository from './pages/PatchRepositoryPage';

import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

const root =
  ReactDOM.createRoot(
    document.getElementById('root')
);

root.render(

  <BrowserRouter>

    <Routes>

      <Route
        path="/"
        element={<App />}
      />

      <Route
        path="/logs"
        element={<LogsPage />}
      />
      <Route path="/clients" element={<Clients />} />
      <Route
        path="/repository"
        element={<PatchRepository />}
      />

    </Routes>

  </BrowserRouter>
);