const STORAGE_KEY = "agri_platform_latest_disease_result";

export function saveDiseaseResult(result) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
}

export function getDiseaseResult() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return null;
  }

  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function clearDiseaseResult() {
  localStorage.removeItem(STORAGE_KEY);
}
