export const diseaseRecommendations = {
  Tomato___Late_blight: {
    displayTitle: "Tomato Late Blight",
    crop: "Tomato",
    conditionType: "Fungal stress",
    priority: "high",
    recommendationStatus: "High priority intervention recommended",
    immediateAction:
      "Remove heavily infected leaves immediately, reduce leaf wetness, and avoid overhead irrigation until the field stabilizes.",
    nutrientSupport:
      "Support the crop with balanced potassium and calcium nutrition to strengthen plant tissue and reduce further stress.",
    fertilizerRecommendation:
      "Use a low-nitrogen, potassium-forward fertigation or foliar support plan. Avoid pushing excess vegetative growth during disease pressure.",
    treatmentGuidance:
      "Use a disease-management spray plan recommended for blight control and rotate chemistry according to agronomy guidance.",
    soilCareAdvice:
      "Improve drainage, avoid prolonged standing water, and keep the root zone aerated with organic matter support.",
    precautions: [
      "Do not over-apply nitrogen during active infection.",
      "Do not irrigate late in the day when foliage stays wet overnight.",
      "Do not leave infected debris in the field after pruning.",
    ],
    stageCards: [
      {
        title: "Immediate Response",
        detail: "Sanitize the field, remove infected foliage, and lower canopy moisture quickly.",
      },
      {
        title: "48 Hour Nutrient Support",
        detail: "Shift to crop-strengthening nutrition with potassium and calcium support.",
      },
      {
        title: "Recovery Monitoring",
        detail: "Check fresh growth and disease spread before returning to normal feeding.",
      },
    ],
    dos: [
      "Maintain air flow between plants.",
      "Use a balanced fertigation plan.",
      "Scout the field daily during humid weather.",
    ],
    donts: [
      "Do not continue heavy nitrogen feeding.",
      "Do not keep leaves wet for long periods.",
      "Do not ignore rapidly spreading lesions.",
    ],
  },
  Tomato___Early_blight: {
    displayTitle: "Tomato Early Blight",
    crop: "Tomato",
    conditionType: "Leaf spot stress",
    priority: "monitor",
    recommendationStatus: "Corrective nutrient and treatment support advised",
    immediateAction:
      "Remove lower infected foliage, reduce splash spread, and keep the canopy clean and ventilated.",
    nutrientSupport:
      "Support plant vigor with balanced NPK and magnesium where deficiency symptoms are visible.",
    fertilizerRecommendation:
      "Continue moderate feeding with controlled nitrogen and improved potassium support to strengthen foliage.",
    treatmentGuidance:
      "Follow a protective spray schedule and rotate products to avoid resistance build-up.",
    soilCareAdvice:
      "Use mulching or drip irrigation to reduce soil splash onto leaves.",
    precautions: [
      "Avoid stress from uneven watering.",
      "Avoid nutrient imbalance from repeated nitrogen-heavy feeding.",
    ],
    stageCards: [
      { title: "Sanitation", detail: "Remove affected lower leaves and clean around the base of plants." },
      { title: "Nutrition Reset", detail: "Maintain balanced feed and reduce stress during fruiting." },
      { title: "Follow-up Check", detail: "Reassess spread after treatment and nutrient correction." },
    ],
    dos: [
      "Use mulch to reduce splash.",
      "Feed evenly with balanced nutrition.",
      "Keep field scouting frequent.",
    ],
    donts: [
      "Do not leave infected lower leaves touching soil.",
      "Do not create dense, wet canopy conditions.",
    ],
  },
  Tomato___healthy: {
    displayTitle: "Tomato Healthy",
    crop: "Tomato",
    conditionType: "Healthy",
    priority: "preventive",
    recommendationStatus: "Preventive nutrition program sufficient",
    immediateAction:
      "Continue preventive crop care and maintain the current healthy plant condition.",
    nutrientSupport:
      "Maintain balanced NPK with calcium and micronutrient support based on crop stage.",
    fertilizerRecommendation:
      "Continue normal growth-stage feeding and avoid sudden nutrient swings.",
    treatmentGuidance:
      "No curative treatment needed. Maintain preventive scouting and hygiene.",
    soilCareAdvice:
      "Keep soil moisture stable and organic matter active for steady nutrient release.",
    precautions: [
      "Avoid over-fertilization even in healthy fields.",
      "Continue preventive scouting for early symptoms.",
    ],
    stageCards: [
      { title: "Preventive Feed", detail: "Stay consistent with crop-stage nutrition." },
      { title: "Routine Monitoring", detail: "Inspect leaves and fruit twice a week." },
      { title: "Canopy Management", detail: "Maintain airflow and clean irrigation scheduling." },
    ],
    dos: [
      "Continue balanced nutrition.",
      "Maintain preventive scouting.",
      "Protect against water stress.",
    ],
    donts: [
      "Do not ignore sanitation because plants look healthy.",
      "Do not push unnecessary nitrogen.",
    ],
  },
  Apple___Apple_scab: {
    displayTitle: "Apple Scab",
    crop: "Apple",
    conditionType: "Fungal disease",
    priority: "high",
    recommendationStatus: "Protective action and canopy care needed",
    immediateAction:
      "Remove infected material, open canopy airflow, and avoid moisture retention on foliage.",
    nutrientSupport:
      "Use balanced nutrition with potassium and calcium support to improve plant strength.",
    fertilizerRecommendation:
      "Avoid heavy nitrogen flushes; maintain moderate feeding with orchard-stage nutrient balance.",
    treatmentGuidance:
      "Use orchard disease-management sprays as advised locally and rotate products carefully.",
    soilCareAdvice:
      "Keep orchard floor clean and improve drainage around root zones.",
    precautions: [
      "Do not allow infected leaves to remain below trees for long.",
      "Avoid excessive dense canopy growth.",
    ],
    stageCards: [
      { title: "Canopy Cleanup", detail: "Prune and remove infected material." },
      { title: "Nutrition Support", detail: "Stabilize potassium and calcium feeding." },
      { title: "Protective Monitoring", detail: "Track new lesions after treatment rounds." },
    ],
    dos: ["Maintain orchard sanitation.", "Support balanced nutrition.", "Inspect new leaves regularly."],
    donts: ["Do not overfeed with nitrogen.", "Do not leave fallen infected leaves untreated."],
  },
  Apple___Black_rot: {
    displayTitle: "Apple Black Rot",
    crop: "Apple",
    conditionType: "Fruit and foliage stress",
    priority: "high",
    recommendationStatus: "High priority orchard response needed",
    immediateAction:
      "Remove infected fruit and twigs immediately and isolate severe infection zones.",
    nutrientSupport:
      "Support orchard resilience with balanced feeding, especially potassium and calcium.",
    fertilizerRecommendation:
      "Continue controlled orchard nutrition and avoid aggressive nitrogen use during infection.",
    treatmentGuidance:
      "Use locally recommended orchard protection measures and maintain sanitation after harvest.",
    soilCareAdvice:
      "Improve soil structure and avoid prolonged root stress during recovery.",
    precautions: [
      "Do not leave mummified fruit on trees.",
      "Avoid stress from irregular irrigation and nutrient shock.",
    ],
    stageCards: [
      { title: "Infected Material Removal", detail: "Remove fruit and twig infection sources." },
      { title: "Recovery Feeding", detail: "Apply balanced orchard nutrient support." },
      { title: "Reassessment", detail: "Check spread before adjusting orchard schedule." },
    ],
    dos: ["Remove infected fruit.", "Maintain clean orchard floor.", "Use balanced nutrient support."],
    donts: ["Do not delay sanitation.", "Do not over-irrigate infected zones."],
  },
  Corn___Common_rust: {
    displayTitle: "Corn Common Rust",
    crop: "Corn",
    conditionType: "Leaf rust stress",
    priority: "monitor",
    recommendationStatus: "Moderate intervention with nutrient support recommended",
    immediateAction:
      "Assess spread across the field and focus on maintaining vigorous, unstressed crop growth.",
    nutrientSupport:
      "Support potassium and zinc where deficiency is visible and maintain balanced nitrogen uptake.",
    fertilizerRecommendation:
      "Stay on a balanced maize feeding schedule and avoid sudden heavy nitrogen correction.",
    treatmentGuidance:
      "Use rust-management sprays where field pressure and stage justify intervention.",
    soilCareAdvice:
      "Keep soil moisture even and avoid root stress from compaction or overwatering.",
    precautions: [
      "Avoid overfeeding nitrogen in a stressed crop.",
      "Do not ignore spread during humid conditions.",
    ],
    stageCards: [
      { title: "Field Assessment", detail: "Measure spread across lower and upper canopy." },
      { title: "Nutrient Balance", detail: "Stabilize potassium and micronutrient support." },
      { title: "Monitoring Window", detail: "Check rust progression over the next 5 to 7 days." },
    ],
    dos: ["Maintain balanced feed.", "Track leaf spread carefully.", "Protect overall crop vigor."],
    donts: ["Do not stress the crop with irregular irrigation.", "Do not ignore upper canopy infection."],
  },
  Corn___healthy: {
    displayTitle: "Corn Healthy",
    crop: "Corn",
    conditionType: "Healthy",
    priority: "preventive",
    recommendationStatus: "Maintain preventive and balanced nutrition",
    immediateAction:
      "Continue preventive care and keep monitoring leaf health during humid periods.",
    nutrientSupport:
      "Maintain crop-stage nitrogen, potassium, and micronutrient support based on field condition.",
    fertilizerRecommendation:
      "Continue standard maize nutrition aligned with vegetative or reproductive stage.",
    treatmentGuidance:
      "No treatment required. Continue scouting and preventive field hygiene.",
    soilCareAdvice:
      "Keep soil moisture uniform and preserve root-zone aeration.",
    precautions: [
      "Avoid over-correction in an already healthy crop.",
      "Do not stop monitoring because the crop currently looks healthy.",
    ],
    stageCards: [
      { title: "Preventive Feed", detail: "Continue stage-appropriate nutrition without excess." },
      { title: "Routine Scouting", detail: "Check canopy for early symptoms and stress." },
      { title: "Soil Stability", detail: "Maintain even irrigation and root-zone health." },
    ],
    dos: ["Keep scouting active.", "Maintain balanced fertilizer use.", "Protect soil moisture uniformity."],
    donts: ["Do not overfeed nitrogen.", "Do not ignore preventive management."],
  },
};

export const fallbackDiseaseRecommendation = {
  displayTitle: "General Plant Health Advisory",
  crop: "Crop not specified",
  conditionType: "Unknown condition",
  priority: "monitor",
  recommendationStatus: "General nutrient and treatment review recommended",
  immediateAction:
    "Inspect the field manually, isolate visible stress areas, and document crop condition before applying corrective inputs.",
  nutrientSupport:
    "Use balanced nutrition and avoid making large fertilizer adjustments without crop-stage validation.",
  fertilizerRecommendation:
    "Prefer moderate, balanced feeding rather than crop-stressing corrective doses.",
  treatmentGuidance:
    "Consult agronomy support before applying crop-specific treatment products.",
  soilCareAdvice:
    "Maintain drainage, stable moisture, and root-zone aeration.",
  precautions: [
    "Avoid aggressive fertilizer use without diagnosis.",
    "Do not ignore rapid symptom spread in the field.",
  ],
  stageCards: [
    { title: "Diagnosis", detail: "Reconfirm crop issue and review field pattern." },
    { title: "Balanced Support", detail: "Maintain moderate nutrition until condition is clarified." },
    { title: "Expert Follow-up", detail: "Consult local agronomy support if symptoms continue." },
  ],
  dos: ["Keep balanced nutrient support.", "Document the field condition.", "Consult an expert if symptoms expand."],
  donts: ["Do not over-correct with fertilizer.", "Do not delay field observation."],
};
