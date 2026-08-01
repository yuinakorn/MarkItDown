# MarkItDown Web

A small local web UI for converting files or pasted text to Markdown with the local MarkItDown package.

## Run

From the repository root:

```bash
pip install -e 'packages/markitdown[all]'
pip install -r webapp/requirements.txt
uvicorn webapp.app:app --reload
```

Then open:

```text
http://127.0.0.1:8000
```

## OCR

Enable the OCR switch in the web UI and provide an OpenAI API key, or set it once before starting the server:

```bash
export OPENAI_API_KEY="..."
uvicorn webapp.app:app --reload
```

OCR uses a vision model such as `gpt-4o-mini` by default. The `markitdown-ocr` plugin handles images embedded in PDF, DOCX, PPTX, and XLSX files; standalone JPG/PNG files use MarkItDown's image converter with the OCR prompt from the UI.

### Local LLM

You can use a local OpenAI-compatible vision server instead of OpenAI. Start your local model server, then either fill the base URL in the web UI or set:

```bash
export OPENAI_BASE_URL="http://127.0.0.1:1234/v1"
export OPENAI_API_KEY="local"
uvicorn webapp.app:app --reload
```

Examples:

- LM Studio: `http://127.0.0.1:1234/v1`
- Ollama OpenAI-compatible endpoint: `http://127.0.0.1:11434/v1`

Use a model that supports vision/image input. Text-only local models cannot OCR images.
