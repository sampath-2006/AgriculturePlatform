export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 300000,
    });
  });
}

export function getFieldAlert(weather) {
  if (weather.humidity >= 85 && weather.rainfall >= 20) {
    return {
      label: "High disease risk",
      tone: "rose",
      detail: "High humidity with meaningful rainfall increases fungal and bacterial field pressure.",
    };
  }

  if (weather.windSpeed >= 22 || weather.temperature >= 37) {
    return {
      label: "Stress watch",
      tone: "amber",
      detail: "Heat or strong wind may stress crops and reduce spray effectiveness.",
    };
  }

  return {
    label: "Stable field conditions",
    tone: "emerald",
    detail: "Conditions are relatively stable for regular scouting and planned field work.",
  };
}

export function getSprayWindow(weather) {
  if (weather.rainfall >= 15 || weather.windSpeed >= 20) {
    return {
      label: "Avoid spray today",
      detail: "Rainfall or strong wind may wash off or drift the spray application.",
    };
  }

  if (weather.humidity >= 88) {
    return {
      label: "Short morning window",
      detail: "High humidity narrows the useful spray window. Prefer early and well-ventilated timing.",
    };
  }

  return {
    label: "Favorable spray window",
    detail: "Conditions are suitable for a planned spray operation with routine precautions.",
  };
}

export function getWeatherRecommendations(weather) {
  const irrigationAdvice =
    weather.rainfall >= 20
      ? "Delay irrigation and monitor field drainage before the next watering cycle."
      : weather.temperature >= 35
        ? "Use light and timely irrigation to reduce crop stress during hot periods."
        : "Maintain the regular irrigation schedule with soil-moisture checks.";

  const sprayAdvice =
    weather.windSpeed >= 20 || weather.rainfall >= 15
      ? "Avoid chemical spray applications until wind and rainfall conditions improve."
      : "Plan spray operations in the early morning while temperature and drift risk remain lower.";

  const cropCareAlert =
    weather.humidity >= 85
      ? "Increase leaf scouting frequency because humidity is favorable for foliar disease spread."
      : "Continue preventive scouting and maintain balanced crop nutrition.";

  return { irrigationAdvice, sprayAdvice, cropCareAlert };
}

export function formatWeatherTimestamp(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateValue));
}
