# MarkItDown & Web UI

MarkItDown เป็นเครื่องมือสำหรับแปลงไฟล์หลากหลายประเภท (PDF, Word, Excel, PowerPoint, รูปภาพ, เสียง, HTML ฯลฯ) ให้เป็น **Markdown** เพื่อนำไปใช้งานกับ LLMs, AI Pipelines หรือเครื่องมือวิเคราะห์ข้อความ

โปรเจกต์นี้รองรับทั้งการใช้งานผ่าน **Python Library / CLI** และมาพร้อมกับ **Local Web UI** สำหรับการอัปโหลดแปลงไฟล์ผ่านหน้าเว็บที่ใช้งานง่าย

---

## 🌟 คุณสมบัติเด่น (Features)

- **รองรับหลายฟอร์แมต**: PDF, DOCX, PPTX, XLSX, XLS, HTML, CSV, JSON, XML, ZIP, EPub ฯลฯ
- **Local Web UI**: หน้าเว็บสำหรับใช้งานง่าย ดึงไฟล์วาง (Drag & Drop) หรือวางข้อความเพื่อแปลงเป็น Markdown ได้ทันที
- **รองรับ OCR / LLM Vision**: รองรับการอ่านและดึงข้อความจากรูปภาพด้วย AI (เช่น OpenAI Vision หรือ Local LLM ผ่าน Ollama)
- **ปรับแต่งไฟล์เอาต์พุตได้**: รองรับตัวเลือก Keep Data URIs สำหรับเก็บรูปภาพเป็น Base64 และการเปิด/ปิด Plugins เสริม

---

## 🛠️ ความต้องการของระบบ (Prerequisites)

- **Python 3.10+**
- *(ตัวเลือกสำหรับ OCR)* **Ollama** หากต้องการใช้งาน Local LLM Vision ในเครื่อง (เช่น `qwen2.5vl:3b`)

---

## 🚀 การติดตั้งและตั้งค่า (Quick Start)

### 1. สร้าง Virtual Environment

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. ติดตั้ง Package และ Dependencies

```bash
# ติดตั้ง MarkItDown core & plugins
pip install -e 'packages/markitdown[all]'

# ติดตั้ง dependencies สำหรับ Web UI
pip install -r webapp/requirements.txt
```

---

## 💻 การใช้งาน (Usage)

### 1. รัน Local Web UI

เริ่มต้นรัน Web Server:

```bash
uvicorn webapp.app:app --reload
```

จากนั้นเปิดเบราว์เซอร์ไปที่:
👉 **`http://127.0.0.1:8000`**

#### 📸 การใช้งาน OCR ร่วมกับ Local LLM (Ollama)
1. เปิดโปรแกรม **Ollama** ในเครื่อง
2. ติ๊กเลือกช่อง **OCR** บนหน้าเว็บ
3. ในช่อง **Base URL** ให้ระบุ: `http://127.0.0.1:11434/v1`
4. เลือกโมเดล Vision เช่น **`qwen2.5vl:3b`** หรือ **`qwen3.5:9b`**
5. ช่อง **OpenAI API Key** สามารถเว้นว่างไว้ได้

---

### 2. การใช้งานผ่าน Command-Line (CLI)

```bash
# แปลงไฟล์ PDF เป็น Markdown
markitdown document.pdf -o output.md

# แปลงไฟล์โดยเปิดใช้งาน Plugins
markitdown --use-plugins document.docx -o output.md
```

---

### 3. การใช้งานผ่าน Python Code

```python
from markitdown import MarkItDown

md = MarkItDown()
result = md.convert("example.pdf")
print(result.text_content)
```

---

## 📁 โครงสร้างโปรเจกต์ (Project Structure)

```text
├── packages/             # Core MarkItDown library & plugins
├── webapp/               # FastAPI Web Application & Static Assets
│   ├── app.py            # Backend Server Logic
│   ├── requirements.txt  # Webapp dependencies
│   └── static/           # HTML, CSS, JS frontend assets
├── build.sh              # Docker build script
└── README.md
```

---

## 🔒 ความปลอดภัย (Security & Credentials)

- โปรเจกต์นี้ไม่มีการฝัง API Key, Secret หรือ Credential ใดๆ ไว้ในโค้ด
- สำหรับการเรียกใช้บริการ AI ภายนอก แนะนำให้ส่งผ่าน Environment Variable `OPENAI_API_KEY` หรือกรอกใน Web UI ชั่วคราวเมื่อต้องการใช้งาน
