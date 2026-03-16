import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell";
import CropRecommendationPage from "./pages/CropRecommendationPage";
import DashboardPage from "./pages/DashboardPage";
import DiseaseDetectionPage from "./pages/DiseaseDetectionPage";
import FarmerSupportPage from "./pages/FarmerSupportPage";
import FertilizerSuggestionPage from "./pages/FertilizerSuggestionPage";
import LandYieldPage from "./pages/LandYieldPage";
import LandingPage from "./pages/LandingPage";
import MarketPricesPage from "./pages/MarketPricesPage";
import WeatherInsightsPage from "./pages/WeatherInsightsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="crop-recommendation" element={<CropRecommendationPage />} />
        <Route path="disease-detection" element={<DiseaseDetectionPage />} />
        <Route path="weather-insights" element={<WeatherInsightsPage />} />
        <Route path="fertilizer-suggestion" element={<FertilizerSuggestionPage />} />
        <Route path="market-prices" element={<MarketPricesPage />} />
        <Route path="farmer-support" element={<FarmerSupportPage />} />
        <Route path="land-yield" element={<LandYieldPage />} />
      </Route>
    </Routes>
  );
}
