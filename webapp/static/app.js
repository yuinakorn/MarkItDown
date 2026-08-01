const form = document.querySelector("#convert-form");
const fileInput = document.querySelector("#file-input");
const fileLabel = document.querySelector("#file-label");
const dropZone = document.querySelector(".drop-zone");
const textInput = document.querySelector("#text-input");
const extensionInput = document.querySelector("#extension-input");
const pluginsInput = document.querySelector("#plugins-input");
const ocrInput = document.querySelector("#ocr-input");
const ocrSettings = document.querySelector("#ocr-settings");
const apiKeyInput = document.querySelector("#api-key-input");
const baseUrlInput = document.querySelector("#base-url-input");
const modelInput = document.querySelector("#model-input");
const ocrPromptInput = document.querySelector("#ocr-prompt-input");
const dataUriInput = document.querySelector("#data-uri-input");
const button = document.querySelector("#convert-button");
const statusText = document.querySelector("#status-text");
const output = document.querySelector("#markdown-output");
const copyButton = document.querySelector("#copy-button");
const downloadButton = document.querySelector("#download-button");

let lastSourceName = "document";

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  fileLabel.textContent = file ? file.name : "เลือกไฟล์";
  if (file && !extensionInput.value) {
    const suffix = file.name.split(".").pop();
    extensionInput.value = suffix && suffix !== file.name ? suffix : "";
  }
});

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropZone.classList.remove("dragover");
  });
});

dropZone.addEventListener("drop", (event) => {
  const [file] = event.dataTransfer.files;
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event("change"));
});

ocrInput.addEventListener("change", () => {
  ocrSettings.hidden = !ocrInput.checked;
  if (ocrInput.checked) {
    pluginsInput.checked = true;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData();
  const file = fileInput.files?.[0];
  const text = textInput.value.trim();

  if (!file && !text) {
    setStatus("เลือกไฟล์หรือวางข้อความก่อน", true);
    return;
  }

  if (file) formData.append("file", file);
  if (text) formData.append("text", text);
  formData.append("extension", extensionInput.value.trim());
  formData.append("use_plugins", pluginsInput.checked ? "true" : "false");
  formData.append("enable_ocr", ocrInput.checked ? "true" : "false");
  formData.append("api_key", apiKeyInput.value.trim());
  formData.append("base_url", baseUrlInput.value.trim());
  formData.append("llm_model", modelInput.value.trim());
  formData.append("ocr_prompt", ocrPromptInput.value.trim());
  formData.append("keep_data_uris", dataUriInput.checked ? "true" : "false");

  setBusy(true);
  setStatus("กำลังแปลง...", false);

  try {
    const response = await fetch("/api/convert", {
      method: "POST",
      body: formData,
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.detail || "Conversion failed");
    }

    output.value = payload.markdown;
    lastSourceName = payload.sourceName || "document";
    copyButton.disabled = false;
    downloadButton.disabled = false;
    setStatus(`${payload.characters.toLocaleString()} chars, ${payload.words.toLocaleString()} words`, false);
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    setBusy(false);
  }
});

copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText(output.value);
  setStatus("คัดลอกแล้ว", false);
});

downloadButton.addEventListener("click", () => {
  const blob = new Blob([output.value], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${baseName(lastSourceName)}.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
});

function setBusy(isBusy) {
  button.disabled = isBusy;
  button.textContent = isBusy ? "กำลังแปลง..." : "-> แปลงเป็น Markdown";
}

function setStatus(message, isError) {
  statusText.textContent = message;
  statusText.classList.toggle("is-error", isError);
}

function baseName(name) {
  return name.replace(/\.[^/.]+$/, "").replace(/[^\w.-]+/g, "-") || "document";
}
