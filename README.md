<div align="center">

<img width="100%" alt="Cognitive Assistant" src="https://capsule-render.vercel.app/api?type=waving&color=0:10231f,100:4d7c0f&height=220&section=header&text=Cognitive%20Assistant&fontSize=48&fontColor=ffffff&animation=fadeIn&fontAlignY=36&desc=Ask%20your%20own%20documents%2C%20even%20handwritten%20ones&descSize=17&descAlignY=58"/>

<img alt="Quote typed files privately / Explain scans with your own Gemini key / Local RAG backend with Qdrant" src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=20&pause=900&color=4d7c0f&center=true&vCenter=true&width=700&lines=Quote+typed+files+privately;Explain+scans+with+your+own+Gemini+key;Local+RAG+backend+with+Qdrant"/>

![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white) ![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white) ![Qdrant](https://img.shields.io/badge/Qdrant-DC244C?style=for-the-badge&logo=qdrant&logoColor=white) ![Ollama](https://img.shields.io/badge/Ollama-222222?style=for-the-badge&logo=ollama&logoColor=white) ![Gemini](https://img.shields.io/badge/Gemini-1C69FF?style=for-the-badge&logo=googlegemini&logoColor=white)

### [🚀 Open the live demo](https://cognitive-assistant-showcase.vercel.app)

<a href="https://cognitive-assistant-showcase.vercel.app"><img width="92%" alt="Screenshot of the Cognitive Assistant web demo" src="docs/showcase/hero.jpg"/></a>

</div>

---

## ✨ What it does

Add a PDF, DOCX, text file or image and ask about it. Without a key, the web demo quotes the closest sentences on your device. With your free Gemini key, it explains scans and handwriting.

| | Feature | Detail |
|:-:|---|---|
| 📄 | **Many formats** | PDF, DOCX, TXT, MD, CSV and images |
| 🔒 | **Private by default** | Keyless mode sends nothing out |
| ✍️ | **Handwriting** | Read by Gemini when you opt in |

## 🧭 How it works

```mermaid
flowchart LR
  F[Your files] --> K{Gemini key?}
  K -->|no| B[BM25 search in browser] --> Q[Quoted sentences]
  K -->|yes| G[Gemini reads files] --> E[Written explanation]
```



## 🏗️ The Python backend

A separate, local retrieval pipeline for typed documents (TXT, PDF, DOCX and CSV). Images and handwriting are handled only by the web demo with a Gemini key.

```mermaid
flowchart LR
  U[Upload] --> X[Extract text] --> C[120-word chunks, 30 overlap] --> V[all-MiniLM-L6-v2] --> D[(Local Qdrant)]
  Q[Question] --> S[Top 5 chunks] --> L[Ollama model, or the passages themselves]
  D --> S
```

| File | What is in it |
|---|---|
| `main.py` | FastAPI routes: upload, files, chat, health |
| `file_handler.py` | Text extraction |
| `ingest.py` | Chunking and indexing |
| `retrieval.py` | Vector search |
| `llm_engine.py` | Local model call, with a fallback to quoted passages |

📚 Deeper notes: [build guide](MCA_Build_Guide_v3_Complete.pdf) and [ingestion code analysis](ingest_code_analysis.pdf).

## ⚡ Run it

```bash
git clone https://github.com/rohithsuresh21/multimodal-cognitive-assistant.git
cd multimodal-cognitive-assistant
pip install -r requirements.txt
uvicorn main:app
```

## 🔍 Good to know

- With a key, your files go to Google. Do not add anything sensitive on the free tier.
- The web demo code is in `web/`. Ollama is optional; without it you get matching passages.

---

<div align="center">

Built by **[Rohith M S](https://github.com/rohithsuresh21)** · IIT Indore

<img width="100%" alt="" src="https://capsule-render.vercel.app/api?type=waving&color=0:4d7c0f,100:10231f&height=100&section=footer"/>

</div>
