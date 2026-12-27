import { ExternalLinkDialog } from './components/ExternalLinkDialog';
import React from "react";
import ReactDOM from "react-dom/client";
import "@tabler/icons-webfont/dist/tabler-icons.min.css";
import App from "./App";
import { FloatingWorkspaceWindow, getFloatingWorkspaceSession } from "./components/FloatingWorkspaces";

const floatingSession = getFloatingWorkspaceSession();
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ExternalLinkDialog />
    {floatingSession ? <FloatingWorkspaceWindow session={floatingSession} /> : <App />}
  </React.StrictMode>,
);
