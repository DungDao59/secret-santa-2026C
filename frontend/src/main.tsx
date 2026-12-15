import { createRoot } from "react-dom/client";
import App from "./App";
import { socketStore } from "./stores/socket.store";

socketStore.connect();
createRoot(document.getElementById("root")!).render(<App />);
