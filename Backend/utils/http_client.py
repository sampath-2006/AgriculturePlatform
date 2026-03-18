from __future__ import annotations

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

from config import settings


def build_retrying_session():
    session = requests.Session()
    retry = Retry(
        total=settings.REQUEST_RETRY_TOTAL,
        connect=settings.REQUEST_RETRY_TOTAL,
        read=settings.REQUEST_RETRY_TOTAL,
        backoff_factor=settings.REQUEST_RETRY_BACKOFF,
        status_forcelist=(429, 500, 502, 503, 504),
        allowed_methods=("GET", "POST"),
        raise_on_status=False,
    )
    adapter = HTTPAdapter(max_retries=retry)
    session.mount("http://", adapter)
    session.mount("https://", adapter)
    return session


HTTP_SESSION = build_retrying_session()
