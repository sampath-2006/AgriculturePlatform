from __future__ import annotations

import re

from config import settings
from utils.http_client import HTTP_SESSION

OCR_SPACE_API_KEY = settings.OCR_SPACE_API_KEY

FIELD_PATTERNS = {
    "N": [r"\b(?:nitrogen|available nitrogen|n)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "P": [r"\b(?:phosphorus|phosphorous|available phosphorus|available p|p)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "K": [r"\b(?:potassium|available potassium|available k|k)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "ph": [r"\b(?:soil\s*ph|ph)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "temperature": [r"\b(?:temperature|temp)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "humidity": [r"\bhumidity\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
    "rainfall": [r"\b(?:rainfall|rain)\b[^0-9]{0,25}(-?\d+(?:\.\d+)?)"],
}


def extract_pdf_text(file_path):
    with open(file_path, "rb") as file_obj:
        raw_text = file_obj.read().decode("latin-1", errors="ignore")

    text_chunks = re.findall(r"[(]([^)]{2,200})[)]", raw_text)
    normalized_chunks = [chunk.replace("\\n", " ").replace("\\r", " ") for chunk in text_chunks]
    combined_text = " ".join(normalized_chunks)
    return re.sub(r"\s+", " ", combined_text)


def extract_numeric_value(source_text, field_name):
    patterns = FIELD_PATTERNS.get(field_name, [])
    for pattern in patterns:
        match = re.search(pattern, source_text, flags=re.IGNORECASE)
        if match:
            return float(match.group(1))
    return None


def _normalize_extracted_text(value: str) -> str:
    cleaned = value.replace("\r", " ").replace("\n", " ").replace("\t", " ")
    return re.sub(r"\s+", " ", cleaned).strip()


def _extract_text_via_ocr_space(file_path: str):
    if not OCR_SPACE_API_KEY:
        raise RuntimeError("OCR provider key is not configured.")

    with open(file_path, "rb") as file_obj:
        response = HTTP_SESSION.post(
            settings.OCR_SPACE_API_URL,
            headers={"apikey": OCR_SPACE_API_KEY},
            files={"file": file_obj},
            data={
                "language": "eng",
                "isOverlayRequired": "false",
                "OCREngine": "2",
                "detectOrientation": "true",
                "scale": "true",
                "isTable": "true",
            },
            timeout=max(settings.REQUEST_TIMEOUT_SECONDS, 45),
        )

    response.raise_for_status()
    payload = response.json()

    if payload.get("IsErroredOnProcessing"):
        message = payload.get("ErrorMessage") or payload.get("ErrorDetails") or "OCR processing failed."
        if isinstance(message, list):
            message = " ".join(str(item) for item in message)
        raise RuntimeError(str(message))

    parsed_results = payload.get("ParsedResults") or []
    extracted_text = " ".join(
        result.get("ParsedText", "")
        for result in parsed_results
        if result.get("ParsedText")
    )

    if not extracted_text.strip():
        raise RuntimeError("The Soil Health Card could not be read clearly.")

    return {
        "text": _normalize_extracted_text(extracted_text),
        "provider": "ocr_space",
        "raw": payload,
    }


def extract_text_from_file(file_path, extension):
    if settings.OCR_PROVIDER == "ocr_space":
        try:
            return _extract_text_via_ocr_space(file_path)
        except Exception as provider_error:
            if extension == ".pdf":
                fallback_text = extract_pdf_text(file_path)
                if fallback_text.strip():
                    return {
                        "text": fallback_text,
                        "provider": "pdf_text_fallback",
                        "raw": {"fallback_reason": str(provider_error)},
                    }
            raise

    if extension == ".pdf":
        fallback_text = extract_pdf_text(file_path)
        return {
            "text": fallback_text,
            "provider": "pdf_text_fallback",
            "raw": {},
        }

    raise RuntimeError("No supported Soil Health Card reader is configured.")
