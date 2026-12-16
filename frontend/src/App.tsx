import DisplayPage from "./pages/public/DisplayPage";
import PrintPage from "./pages/public/PrintPage";
import TreePage from "./pages/public/TreePage";

// Three public pages, no access tiers (no login by design), so a path switch is enough — no router library.
//   /         members' phones: view the tree, hang an ornament
//   /display  the projector in Audi 2.1.4
//   /print    the QR poster for the check-in desk
export default function App() {
  const path = location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/display") return <DisplayPage />;
  if (path === "/print") return <PrintPage />;
  return <TreePage />;
}
