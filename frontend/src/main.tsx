import { createRoot } from "react-dom/client";
import App from "./App";
import { socketStore } from "./stores/socket.store";
import { themeStore } from "./stores/theme.store";

// The projector starts with the lights off (dark room); phones start with them on. The print poster is always light.
const path = location.pathname.replace(/\/+$/, "");
if (path === "/print") document.documentElement.setAttribute("data-theme", "light");
else themeStore.init(path === "/display" ? "dark" : "light");

if (path !== "/print") socketStore.connect();
createRoot(document.getElementById("root")!).render(<App />);
