import api from "../api/api";

export async function getCropRecommendationByManualValues(values) {
  const response = await api.post("/crop/predict", {
    N: Number(values.N),
    P: Number(values.P),
    K: Number(values.K),
    temperature: Number(values.temperature),
    humidity: Number(values.humidity),
    ph: Number(values.ph),
    rainfall: Number(values.rainfall),
  });

  return response.data;
}

export async function getCropRecommendationBySoilCard(file) {
  const formData = new FormData();
  formData.append("soil_health_card", file);

  const response = await api.post("/crop/predict-soil-card", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}
