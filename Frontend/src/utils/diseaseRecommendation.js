import {
  diseaseRecommendations,
  fallbackDiseaseRecommendation,
} from "../data/diseaseRecommendations";

export function parseDiseaseName(diseaseName) {
  if (!diseaseName) {
    return { crop: "", condition: "" };
  }

  const [crop = "", condition = ""] = diseaseName.split("___");
  return { crop, condition: condition.replaceAll("_", " ") };
}

export function getRecommendationByDisease(diseaseName) {
  return diseaseRecommendations[diseaseName] || fallbackDiseaseRecommendation;
}

export function getPriorityTone(priority) {
  if (priority === "high") {
    return "rose";
  }
  if (priority === "preventive") {
    return "emerald";
  }
  return "amber";
}
