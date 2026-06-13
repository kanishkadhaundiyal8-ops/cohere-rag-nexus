import { Routes, Route } from "react-router";
import { Layout } from "./components/ui-custom/Layout";
import { LiquidAura } from "./components/ui-custom/LiquidAura";
import Dashboard from "./pages/Dashboard";
import Documents from "./pages/Documents";
import SearchPage from "./pages/SearchPage";
import RagChat from "./pages/RagChat";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <>
      <LiquidAura />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="*"
          element={
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/chat" element={<RagChat />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Layout>
          }
        />
      </Routes>
    </>
  );
}
