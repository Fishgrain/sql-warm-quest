import React from "react";
import { createRoot } from "react-dom/client";
import Home from "../app/page";
import "../app/globals.css";

const root = document.getElementById("root");
if (!root) throw new Error("找不到页面根节点。请重新加载页面。");

createRoot(root).render(
  <React.StrictMode>
    <Home />
  </React.StrictMode>,
);
