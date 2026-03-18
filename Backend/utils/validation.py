from __future__ import annotations

import re
from typing import Iterable


EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def cleaned_string(value, field_name, min_length=0, max_length=255):
    text = str(value or "").strip()
    if len(text) < min_length:
        raise ValueError(f"{field_name} is required.")
    if len(text) > max_length:
        raise ValueError(f"{field_name} must be {max_length} characters or fewer.")
    return text


def validated_email(value, field_name="Email"):
    text = cleaned_string(value, field_name, min_length=3, max_length=255).lower()
    if not EMAIL_PATTERN.match(text):
        raise ValueError(f"{field_name} must be a valid email address.")
    return text


def float_in_range(value, field_name, minimum=None, maximum=None):
    try:
        number = float(value)
    except (TypeError, ValueError) as exc:
        raise ValueError(f"{field_name} must be numeric.") from exc

    if minimum is not None and number < minimum:
        raise ValueError(f"{field_name} must be at least {minimum}.")
    if maximum is not None and number > maximum:
        raise ValueError(f"{field_name} must be at most {maximum}.")
    return number


def required_fields(data, field_names: Iterable[str]):
    missing = [field for field in field_names if field not in data or data.get(field) in (None, "", [])]
    if missing:
        raise ValueError(f"Missing required fields: {', '.join(missing)}")
