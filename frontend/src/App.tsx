import TreePage from "./pages/public/TreePage";

// Single public page: no access tiers exist (no login by design), so no route table/guard yet.
export default function App() {
  return <TreePage />;
}
