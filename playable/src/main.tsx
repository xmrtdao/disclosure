import React from "react";
import { createRoot } from "react-dom/client";
import { DisclosureGame } from "./components/disclosure-game";
import "../styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root mount element");

createRoot(root).render(
  <React.StrictMode>
    <DisclosureGame />
  </React.StrictMode>,
);
