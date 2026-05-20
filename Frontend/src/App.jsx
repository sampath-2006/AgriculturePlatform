import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicOnlyRoute from "./components/auth/PublicOnlyRoute";
import AppShell from "./components/layout/AppShell";
import CropRecommendationPage from "./pages/CropRecommendationPage";
import DashboardPage from "./pages/DashboardPage";
import DiseaseDetectionPage from "./pages/DiseaseDetectionPage";
import FarmerSupportPage from "./pages/FarmerSupportPage";
import FertilizerSuggestionPage from "./pages/FertilizerSuggestionPage";
import LandYieldPage from "./pages/LandYieldPage";
import LoginPage from "./pages/LoginPage";
import MapPage from "./pages/MapPage";
import PriceComparisonPage from "./pages/PriceComparisonPage";
import NewsPage from "./pages/NewsPage";
import SignupPage from "./pages/SignupPage";
import WeatherInsightsPage from "./pages/WeatherInsightsPage";

function RootRedirect() {
  return <Navigate to="/app/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/app" element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="crop-recommendation" element={<CropRecommendationPage />} />
          <Route path="disease-detection" element={<DiseaseDetectionPage />} />
          <Route path="weather-insights" element={<WeatherInsightsPage />} />
          <Route path="agriculture-news" element={<NewsPage />} />
          <Route path="fertilizer-suggestion" element={<FertilizerSuggestionPage />} />
          <Route path="market-prices" element={<MapPage />} />
          <Route path="price-comparison" element={<PriceComparisonPage />} />
          <Route path="farmer-support" element={<FarmerSupportPage />} />
          <Route path="land-yield" element={<LandYieldPage />} />
        </Route>
      </Route>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
