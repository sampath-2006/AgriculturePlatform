import { useEffect, useState } from "react";
import api from "../api/api";
import PageHeader from "../components/common/PageHeader";
import SectionCard from "../components/common/SectionCard";
import StatusBadge from "../components/common/StatusBadge";
import { parseDiseaseName } from "../utils/diseaseRecommendation";
import { saveDiseaseResult } from "../utils/diseaseStorage";
import { Link } from "react-router-dom";

export default function DiseaseDetectionPage() {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : "");
    setResult(null);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!imageFile) {
      setError("Please choose an image before detection.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");
      const formData = new FormData();
      formData.append("image", imageFile);

      const response = await api.post("/disease/predict", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      const parsed = parseDiseaseName(response.data.disease);
      saveDiseaseResult({
        ...response.data,
        crop: parsed.crop,
        imagePreview: previewUrl,
      });
    } catch (submitError) {
      setResult(null);
      setError(submitError.response?.data?.error || "Unable to detect disease right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Plant Health"
        title="Disease detection"
        description="Upload a clear crop image to identify likely disease symptoms and get guidance for the next step."
      />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.8fr]">
        <SectionCard title="Upload crop image" description="Choose a clear photo of the affected leaf or plant for a better result.">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <label className="flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-emerald-300 hover:bg-white">
              <span className="text-sm font-semibold text-slate-700">Choose plant image</span>
              <span className="mt-2 text-sm text-slate-500">JPG, PNG, or other crop image file</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>

            {previewUrl ? (
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
                <img src={previewUrl} alt="Selected crop preview" className="h-80 w-full object-cover" />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Detecting..." : "Detect Disease"}
            </button>
          </form>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Detection result" description="See the detected issue and how confident the result is.">
            {result ? (
              <div className="space-y-4 rounded-3xl bg-emerald-50 p-5">
                <StatusBadge tone="emerald">Detection Ready</StatusBadge>
                <div>
                  <p className="text-sm font-medium text-slate-500">Disease</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">{result.disease}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Confidence</p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">
                    {(result.confidence * 100).toFixed(2)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Suggested next step</p>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Review the field carefully and continue with fertilizer guidance for supportive care planning.
                  </p>
                </div>
                <div className="pt-2">
                  <Link
                    to="/app/fertilizer-suggestion"
                    className="inline-flex rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600"
                  >
                    Open Fertilizer Guidance
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-500">
                Upload an image and run detection to see the disease result.
              </div>
            )}

            {error ? (
              <div className="mt-4 rounded-3xl bg-rose-50 p-5 text-sm leading-7 text-rose-700">
                {error}
              </div>
            ) : null}
          </SectionCard>

          <SectionCard title="Helpful tips" description="A few simple ways to improve disease checks.">
            <ul className="space-y-3 text-sm leading-7 text-slate-600">
              <li>Use a well-lit image with the affected leaf clearly visible.</li>
              <li>Keep the leaf centered and avoid blurry photos.</li>
              <li>Compare the result with what you see in the field before taking action.</li>
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
