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
import MarketPricesPage from "./pages/MarketPricesPage";
import PriceComparisonPage from "./pages/PriceComparisonPage";
import NewsPage from "./pages/NewsPage";
import SignupPage from "./pages/SignupPage";
import WeatherInsightsPage from "./pages/WeatherInsightsPage";
import { useAuth } from "./context/AuthContext";

function RootRedirect() {
  const { isAuthenticated, isCheckingAuth } = useAuth();

  if (isCheckingAuth) {
    return null;
  }

  return <Navigate to={isAuthenticated ? "/app/dashboard" : "/login"} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="crop-recommendation" element={<CropRecommendationPage />} />
          <Route path="disease-detection" element={<DiseaseDetectionPage />} />
          <Route path="weather-insights" element={<WeatherInsightsPage />} />
          <Route path="agriculture-news" element={<NewsPage />} />
          <Route path="fertilizer-suggestion" element={<FertilizerSuggestionPage />} />
          <Route path="market-prices" element={<MarketPricesPage />} />
          <Route path="price-comparison" element={<PriceComparisonPage />} />
          <Route path="farmer-support" element={<FarmerSupportPage />} />
          <Route path="land-yield" element={<LandYieldPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
