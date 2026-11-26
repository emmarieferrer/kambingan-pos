import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { DataProvider } from "./context/DataContext.jsx";
import "./index.css";

// 👇 Kunin ang kasalukuyang user para gawing key
const currentUser = localStorage.getItem("currentUser");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <DataProvider>
        {/* 👇 ITO ANG MAGIC: Kapag nagbago ang user, magre-reset ang buong App */}
        <App key={currentUser} />
      </DataProvider>
    </BrowserRouter>
  </React.StrictMode>
);