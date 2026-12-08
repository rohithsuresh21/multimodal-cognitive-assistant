"""Answer from retrieved context with a local Ollama model, or return the passages if none is running."""
import json
import os
import urllib.request

URL = os.environ.get("OLLAMA_URL", "http://localhost:11434/api/chat")
MODEL = os.environ.get("OLLAMA_MODEL", "mistral")


def chat(text, context="", history=None):
    system = "Answer using only the context. If it is not there, say so.\n\nContext:\n" + (context or "(none)")
    messages = [{"role": "system", "content": system}, *(history or []), {"role": "user", "content": text}]
    body = json.dumps({"model": MODEL, "messages": messages, "stream": False}).encode()
    try:
        req = urllib.request.Request(URL, body, {"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as r:
            reply = json.load(r)["message"]["content"]
    except (OSError, KeyError, ValueError):
        reply = context or "No uploaded file covers that, and no local language model is running."
    return {"reply": reply, "context": context}
