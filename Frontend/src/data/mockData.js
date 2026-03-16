export const dashboardStats = [
  {
    label: "Supported Locations",
    value: "10+",
    hint: "Andhra Pradesh, Telangana, Tamil Nadu, and platform-ready expansion points.",
  },
  {
    label: "Prediction Modules",
    value: "2 Live",
    hint: "Crop recommendation and disease detection are ready to connect with your Flask APIs.",
  },
  {
    label: "Operational Scope",
    value: "Field to Market",
    hint: "Weather, fertilizer, market movement, farmer support, and yield planning included.",
  },
];

export const dashboardHighlights = [
  {
    title: "Crop Recommendation",
    subtitle: "API Ready",
    description: "Use soil nutrients and climate conditions to determine the most suitable crop for the field.",
    route: "/app/crop-recommendation",
  },
  {
    title: "Disease Detection",
    subtitle: "Image Workflow",
    description: "Upload a leaf image, preview it, and detect disease classes with confidence output.",
    route: "/app/disease-detection",
  },
  {
    title: "Weather Insights",
    subtitle: "Mock UI",
    description: "Modern widgets for risk signals, rainfall, humidity, and timing decisions.",
    route: "/app/weather-insights",
  },
];

export const weatherWidgets = [
  { label: "Rainfall", value: "72 mm", tone: "emerald" },
  { label: "Humidity", value: "81%", tone: "blue" },
  { label: "Spray Window", value: "4 hrs", tone: "amber" },
  { label: "Field Alert", value: "Medium Risk", tone: "rose" },
];

export const fertilizerSchedule = [
  { phase: "Basal", recommendation: "Apply compost + phosphorus-rich starter mix" },
  { phase: "Vegetative", recommendation: "Split nitrogen application with irrigation support" },
  { phase: "Flowering", recommendation: "Use potassium support for fruit and grain development" },
];

export const marketRows = [
  { crop: "Tomato", market: "Vijayawada", price: "Rs 1,620/qtl", change: "+4.8%" },
  { crop: "Paddy", market: "Amaravati", price: "Rs 3,480/qtl", change: "+1.9%" },
  { crop: "Cotton", market: "Hyderabad", price: "Rs 7,225/qtl", change: "-0.6%" },
];

export const supportTickets = [
  "Need pest management support for cotton field in Warangal",
  "Farmer wants irrigation scheduling help for paddy field",
  "Request for market dispatch guidance before harvest",
];

export const landWidgets = [
  { title: "Cultivated Area", value: "14 Acres" },
  { title: "Projected Yield", value: "128.8 qtl" },
  { title: "Resource Efficiency", value: "84%" },
];
