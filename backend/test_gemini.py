"""Independent Gemini API smoke test for AutoSpec AI (Phase 2).

Usage (from backend/ with venv activated):
    python test_gemini.py

Never prints or logs the full API key.
"""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

from app.rag import (
    get_api_key,
    get_chat_model,
    get_client,
    list_available_generation_models,
)

TEST_PROMPT = "Explain what an automotive braking system is in two sentences."


def main() -> int:
    env_path = Path(__file__).resolve().parent / ".env"
    load_dotenv(env_path)

    api_key = get_api_key()
    if not api_key:
        print("FAIL: GEMINI_API_KEY is missing or still set to the placeholder in backend/.env")
        return 1

    print(f"API Key detected: yes (length={len(api_key)}, prefix={api_key[:4]}...)")
    configured_model = get_chat_model()
    print(f"Configured GEMINI_MODEL: {configured_model}")

    client = get_client()
    if client is None:
        print("FAIL: google-genai SDK is not installed. Run: pip install -r requirements.txt")
        return 1

    print("Listing available Gemini text-generation models for this key...")
    available = list_available_generation_models(client)
    if available:
        print(f"Available models ({len(available)}): {', '.join(available[:10])}")
    else:
        print("WARNING: Could not list models (check key/network). Proceeding with configured model.")

    model_to_test = configured_model
    if available and configured_model not in available:
        model_to_test = available[0]
        print(
            f"NOTE: '{configured_model}' is not in the live model list. "
            f"Testing '{model_to_test}' instead — update GEMINI_MODEL={model_to_test} in backend/.env"
        )

    print(f"\nSending test prompt to {model_to_test}...")
    try:
        response = client.models.generate_content(
            model=model_to_test,
            contents=TEST_PROMPT,
        )
        text = (getattr(response, "text", "") or "").strip()
        if not text:
            print("FAIL: Received an empty response from Gemini.")
            return 1
        print("\nSUCCESS — Gemini response:")
        print(text)
        return 0
    except Exception as exc:
        print(f"\nFAIL: {type(exc).__name__}: {exc}")
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
