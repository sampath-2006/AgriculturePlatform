import api from "../api/api";

export async function getSupportedLocations(query = "") {
  const response = await api.get("/platform/locations", {
    params: query ? { q: query } : {},
  });

  return response.data;
}

export async function getPlatformDashboard(location) {
  const response = await api.get("/platform/dashboard", {
    params: location ? { location } : {},
  });

  return response.data;
}

export async function getPlatformFertilizerSuggestion(payload) {
  const response = await api.post("/platform/fertilizer-suggestion", payload);
  return response.data;
}

export async function getYieldManagementProjection(payload) {
  const response = await api.post("/platform/yield-management", payload);
  return response.data;
}

export async function submitPlatformFeedback(payload) {
  const response = await api.post("/platform/feedback", payload);
  return response.data;
}
