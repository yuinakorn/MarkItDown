from __future__ import annotations

import io
import os
import sys
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parents[1]
PACKAGE_SRC = ROOT / "packages" / "markitdown" / "src"
if str(PACKAGE_SRC) not in sys.path:
    sys.path.insert(0, str(PACKAGE_SRC))

from markitdown import MarkItDown, StreamInfo  # noqa: E402


STATIC_DIR = Path(__file__).parent / "static"

app = FastAPI(title="MarkItDown Web")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000", "http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def index() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html")


@app.post("/api/convert")
async def convert(
    file: Annotated[UploadFile | None, File()] = None,
    text: Annotated[str | None, Form()] = None,
    extension: Annotated[str | None, Form()] = None,
    use_plugins: Annotated[bool, Form()] = False,
    enable_ocr: Annotated[bool, Form()] = False,
    api_key: Annotated[str | None, Form()] = None,
    base_url: Annotated[str | None, Form()] = None,
    llm_model: Annotated[str | None, Form()] = None,
    ocr_prompt: Annotated[str | None, Form()] = None,
    keep_data_uris: Annotated[bool, Form()] = False,
) -> dict[str, str | int | None]:
    if file is None and not text:
        raise HTTPException(status_code=400, detail="Select a file or paste text first.")

    llm_kwargs: dict[str, object] = {}
    if enable_ocr:
        resolved_api_key = (api_key or os.getenv("OPENAI_API_KEY") or "").strip()
        resolved_base_url = (base_url or os.getenv("OPENAI_BASE_URL") or "").strip()
        if not resolved_api_key and not resolved_base_url:
            raise HTTPException(
                status_code=400,
                detail=(
                    "OCR requires an OpenAI API key, OPENAI_API_KEY, "
                    "or a local OpenAI-compatible base URL."
                ),
            )

        try:
            from openai import OpenAI
        except ImportError as exc:
            raise HTTPException(
                status_code=500,
                detail="Install OCR dependencies first: pip install -r webapp/requirements.txt",
            ) from exc

        client_kwargs = {"api_key": resolved_api_key or "local"}
        if resolved_base_url:
            client_kwargs["base_url"] = resolved_base_url

        llm_kwargs = {
            "llm_client": OpenAI(**client_kwargs),
            "llm_model": (llm_model or "gpt-4o-mini").strip() or "gpt-4o-mini",
            "llm_prompt": (ocr_prompt or _default_ocr_prompt()).strip()
            or _default_ocr_prompt(),
        }

    converter = MarkItDown(
        enable_plugins=use_plugins or enable_ocr,
        **llm_kwargs,
    )

    try:
        if file is not None:
            filename = file.filename or "uploaded-file"
            suffix = _normalize_extension(extension) or Path(filename).suffix or None
            stream_info = StreamInfo(extension=suffix, mimetype=file.content_type)
            contents = await file.read()
            result = converter.convert_stream(
                io.BytesIO(contents),
                stream_info=stream_info,
                keep_data_uris=keep_data_uris,
            )
            source_name = filename
        else:
            source_text = text or ""
            suffix = _normalize_extension(extension) or ".txt"
            stream_info = StreamInfo(extension=suffix, mimetype="text/plain", charset="utf-8")
            result = converter.convert_stream(
                io.BytesIO(source_text.encode("utf-8")),
                stream_info=stream_info,
                keep_data_uris=keep_data_uris,
            )
            source_name = "pasted-text"
    except Exception as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    markdown = result.markdown
    return {
        "markdown": markdown,
        "sourceName": source_name,
        "characters": len(markdown),
        "words": len(markdown.split()),
    }


def _normalize_extension(extension: str | None) -> str | None:
    value = (extension or "").strip().lower()
    if not value:
        return None
    return value if value.startswith(".") else f".{value}"


def _default_ocr_prompt() -> str:
    return (
        "Extract all readable text from this image. Return only the extracted text, "
        "preserving the original order, line breaks, and table-like structure. "
        "Do not add commentary."
    )
