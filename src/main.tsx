import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import App from "./App.tsx";
import Companies from "./pages/Companies";
import "./index.css";
import Statistics from "./pages/Statistics";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/statistics" element={<Statistics />} />
      </Routes>
    </BrowserRouter>
    <Analytics />
  </StrictMode>
);