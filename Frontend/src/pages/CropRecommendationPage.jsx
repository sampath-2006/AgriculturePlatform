import { useMemo, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import SoilCardUpload from "../components/crop/SoilCardUpload";
import {
  getCropRecommendationByManualValues,
  getCropRecommendationBySoilCard,
} from "../services/cropService";

const initialForm = {
  N: "",
  P: "",
  K: "",
  temperature: "",
  humidity: "",
  ph: "",
  rainfall: "",
};

const initialUploadState = {
  recommendedCrop: "",
  extractedValues: null,
  confidence: "",
  quality: "",
};

const fieldMeta = [
  {
    name: "N",
    label: "Nitrogen (N)",
    placeholder: "Enter Nitrogen value",
    min: 0,
    max: 300,
    helper: "Helps support leafy growth and crop vigor.",
  },
  {
    name: "P",
    label: "Phosphorus (P)",
    placeholder: "Enter Phosphorus value",
    min: 0,
    max: 300,
    helper: "Important for root development and early growth.",
  },
  {
    name: "K",
    label: "Potassium (K)",
    placeholder: "Enter Potassium value",
    min: 0,
    max: 300,
    helper: "Supports plant strength, water balance, and crop quality.",
  },
  {
    name: "temperature",
    label: "Temperature",
    placeholder: "Enter temperature",
    min: 0,
    max: 60,
    helper: "Use the current or expected field temperature.",
  },
  {
    name: "humidity",
    label: "Humidity",
    placeholder: "Enter humidity",
    min: 0,
    max: 100,
    helper: "Relative humidity affects crop suitability and stress conditions.",
  },
  {
    name: "ph",
    label: "pH",
    placeholder: "Enter pH",
    min: 1,
    max: 14,
    helper: "Soil pH helps determine how easily nutrients are available to plants.",
  },
  {
    name: "rainfall",
    label: "Rainfall",
    placeholder: "Enter rainfall",
    min: 0,
    max: 5000,
    helper: "Use recent or expected rainfall for better recommendations.",
  },
];

function validateManualValues(form) {
  for (const field of fieldMeta) {
    const rawValue = form[field.name];
    const numericValue = Number(rawValue);

    if (rawValue === "" || Number.isNaN(numericValue)) {
      return `Please enter a valid value for ${field.label}.`;
    }

    if (field.min !== undefined && numericValue < field.min) {
      return `${field.label} must be at least ${field.min}.`;
    }

    if (field.max !== undefined && numericValue > field.max) {
      return `${field.label} must be ${field.max} or lower.`;
    }
  }

  return "";
}

function ResultCard({ title, recommendation, description, badgeLabel }) {
  if (!recommendation) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-500">
        {description}
      </div>
    );
  }

  return (
    <div className="rounded-3xl bg-emerald-50 p-5">
      <StatusBadge tone="emerald">{badgeLabel}</StatusBadge>
      <p className="mt-4 text-3xl font-semibold capitalize text-slate-950">{recommendation}</p>
      <p className="mt-3 text-sm leading-7 text-slate-600">{title}</p>
    </div>
  );
}

export default function CropRecommendationPage() {
  const [activeMode, setActiveMode] = useState("manual");
  const [form, setForm] = useState(initialForm);
  const [manualResult, setManualResult] = useState("");
  const [uploadResult, setUploadResult] = useState(initialUploadState);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);
  const [isSubmittingUpload, setIsSubmittingUpload] = useState(false);

  const filledValues = useMemo(
    () => Object.values(form).filter((value) => value !== "").length,
    [form]
  );

  const extractedValueEntries = useMemo(() => {
    if (!uploadResult.extractedValues) {
      return [];
    }

    return Object.entries(uploadResult.extractedValues);
  }, [uploadResult.extractedValues]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleManualSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateManualValues(form);
    if (validationError) {
      setError(validationError);
      setManualResult("");
      return;
    }

    try {
      setIsSubmittingManual(true);
      setError("");
      setManualResult("");
      const response = await getCropRecommendationByManualValues(form);
      setManualResult(response.recommended_crop);
    } catch (submitError) {
      setError(submitError.response?.data?.error || "Unable to suggest the best crop right now.");
    } finally {
      setIsSubmittingManual(false);
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setError("");
    setUploadResult(initialUploadState);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setUploadResult(initialUploadState);
    setError("");
  };

  const handleUploadSubmit = async () => {
    if (!selectedFile) {
      setError("Please upload a Soil Health Card file first.");
      return;
    }

    try {
      setIsSubmittingUpload(true);
      setError("");
      setUploadResult(initialUploadState);
      const response = await getCropRecommendationBySoilCard(selectedFile);
      setUploadResult({
        recommendedCrop: response.recommended_crop || "",
        extractedValues: response.extracted_values || null,
        confidence: response.confidence || "",
        quality: response.recommendation_quality || "",
      });
    } catch (submitError) {
      setError(
        submitError.response?.data?.error ||
          "We could not read the Soil Health Card properly. Please try another file or use manual entry."
      );
    } finally {
      setIsSubmittingUpload(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Smart Field Planning"
        title="Crop recommendation"
        description="Choose how you want to provide field information: enter the values manually or upload a Soil Health Card to extract soil values automatically and get a crop suggestion."
      />

      <SectionCard
        title="Choose your input method"
        description="Use whichever option is easier for you. Both paths lead to the same crop recommendation flow."
      >
        <div className="inline-flex rounded-full bg-slate-100 p-1">
          {[
            { key: "manual", label: "Manual Entry" },
            { key: "upload", label: "Upload Soil Health Card" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveMode(tab.key);
                setError("");
              }}
              className={`rounded-full px-5 py-3 text-sm font-semibold transition ${
                activeMode === tab.key
                  ? "bg-slate-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </SectionCard>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]">
        <div className="space-y-6">
          {activeMode === "manual" ? (
            <SectionCard
              title="Soil and climate details"
              description="Provide the values below as accurately as possible for a more reliable recommendation."
            >
              <form className="grid gap-4 md:grid-cols-2" onSubmit={handleManualSubmit}>
                {fieldMeta.map((field) => (
                  <label key={field.name} className="flex flex-col gap-2">
                    <span className="text-sm font-medium text-slate-700">{field.label}</span>
                    <input
                      type="number"
                      step="any"
                      min={field.min}
                      max={field.max}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:bg-white"
                      required
                    />
                    <span className="text-xs leading-6 text-slate-500">{field.helper}</span>
                  </label>
                ))}

                <button
                  type="submit"
                  disabled={isSubmittingManual}
                  className="md:col-span-2 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmittingManual ? "Finding the best crop..." : "Get Smart Recommendation"}
                </button>
              </form>
            </SectionCard>
          ) : (
            <>
              <SectionCard
                title="Upload Soil Health Card"
                description="The platform reads the soil values from your card and uses them to suggest a suitable crop for the field."
              >
                <SoilCardUpload
                  file={selectedFile}
                  onFileChange={handleFileChange}
                  onRemove={handleRemoveFile}
                  isProcessing={isSubmittingUpload}
                />

                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {[
                    { step: "1. Upload card", detail: "Choose a Soil Health Card in PDF or image format." },
                    { step: "2. Extract values", detail: "The platform reads key soil values such as N, P, K, and pH." },
                    { step: "3. Get crop suggestion", detail: "You receive a crop recommendation based on the extracted values." },
                  ].map((item) => (
                    <div key={item.step} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                      <p className="text-sm font-semibold text-slate-950">{item.step}</p>
                      <p className="mt-3 text-sm leading-7 text-slate-600">{item.detail}</p>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleUploadSubmit}
                  disabled={isSubmittingUpload}
                  className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmittingUpload ? "Reading your Soil Health Card..." : "Get Recommendation From Soil Card"}
                </button>
              </SectionCard>

              {uploadResult.extractedValues ? (
                <SectionCard
                  title="Extracted soil values"
                  description="These values were read from your Soil Health Card and used for the crop suggestion."
                >
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {extractedValueEntries.map(([key, value]) => (
                      <div key={key} className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                          {key}
                        </p>
                        <p className="mt-4 text-2xl font-semibold text-slate-950">{value}</p>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              ) : null}
            </>
          )}
        </div>

        <div className="space-y-6">
          <SectionCard
            title={activeMode === "manual" ? "Recommended crop" : "Best crop for your field"}
            description={
              activeMode === "manual"
                ? "Your best crop match appears here after the field values are submitted."
                : "After the Soil Health Card is read, the crop suggestion and extracted values are shown here."
            }
          >
            {activeMode === "manual" ? (
              <ResultCard
                title="This crop is the strongest match for the soil nutrients and weather conditions you entered."
                recommendation={manualResult}
                badgeLabel="Smart recommendation ready"
                description="Fill in the field values and submit them to see the best crop for your land."
              />
            ) : (
              <div className="space-y-4">
                <ResultCard
                  title="This crop is the best match based on the soil values extracted from your Soil Health Card."
                  recommendation={uploadResult.recommendedCrop}
                  badgeLabel="Soil card recommendation ready"
                  description="Upload a Soil Health Card to see the extracted soil values and the suggested crop."
                />

                {uploadResult.confidence || uploadResult.quality ? (
                  <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                    <p className="text-sm font-medium text-slate-500">Recommendation quality</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      {uploadResult.confidence ? (
                        <StatusBadge tone="emerald">
                          Confidence: {uploadResult.confidence}
                        </StatusBadge>
                      ) : null}
                      {uploadResult.quality ? (
                        <StatusBadge tone="blue">{uploadResult.quality}</StatusBadge>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            {error ? (
              <div className="mt-4 rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">
                {error}
              </div>
            ) : null}
          </SectionCard>

          <SectionCard
            title={activeMode === "manual" ? "Soil and climate summary" : "Why upload a Soil Health Card?"}
            description={
              activeMode === "manual"
                ? "A quick view of how much field information has been added so far."
                : "Uploading a Soil Health Card can save time and reduce manual data entry."
            }
          >
            {activeMode === "manual" ? (
              <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5">
                <p className="text-sm font-medium text-slate-500">Completed values</p>
                <p className="mt-3 text-3xl font-semibold text-slate-950">{filledValues} / 7</p>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                  A complete set of soil and climate values helps improve the quality of the crop suggestion.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm leading-7 text-slate-600">
                <p>It helps the platform use recorded soil values directly instead of entering each one manually.</p>
                <p>It is useful for farmers who already have a Soil Health Card from soil testing services.</p>
                <p>It can also help reduce mistakes when reading multiple nutrient values from paper reports.</p>
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <SectionCard
          title="How recommendations are made"
          description="The recommendation compares nutrient balance, pH, rainfall, and local climate conditions together."
        >
          <div className="space-y-4 text-sm leading-7 text-slate-600">
            <p>Soil nutrients help identify what kind of crop can grow strongly and maintain good productivity.</p>
            <p>Weather values such as humidity, temperature, and rainfall improve the quality of the match.</p>
            <p>Balanced values usually lead to stronger and more reliable crop choices.</p>
          </div>
        </SectionCard>

        <SectionCard
          title="Tips for accurate input"
          description="Small improvements in the input values can make the recommendation more useful."
        >
          <ul className="space-y-3 text-sm leading-7 text-slate-600">
            <li>Use the latest soil test values for N, P, K, and pH.</li>
            <li>Use recent or expected weather values from your area.</li>
            <li>Keep pH between 1 and 14 and avoid entering guessed values if possible.</li>
          </ul>
        </SectionCard>

        <SectionCard
          title="Field guidance"
          description="Use the recommendation as a planning aid before final crop selection."
        >
          <ul className="space-y-3 text-sm leading-7 text-slate-600">
            <li>Compare the result with local water availability and season timing.</li>
            <li>Check disease risk and nutrient planning after selecting the crop.</li>
            <li>Consult a local agronomist if your field has unusual soil conditions.</li>
          </ul>
        </SectionCard>
      </div>
    </div>
  );
}
