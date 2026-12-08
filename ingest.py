import os
import uuid

from qdrant_client.models import Distance, PointStruct, VectorParams

from retrieval import COLLECTION_NAME, _get_client, _get_encoder


def chunk(text, size=120, overlap=30):
    words = text.split()
    for i in range(0, len(words), size - overlap):
        yield " ".join(words[i:i + size])
        if i + size >= len(words):
            break


def ingest_knowledge(txt_path):
    """Chunk a text file, embed it and store it in the local Qdrant collection."""
    with open(txt_path, "r", encoding="utf-8", errors="ignore") as f:
        chunks = list(chunk(f.read()))
    if not chunks:
        return 0
    source = os.path.basename(txt_path).replace("_extracted.txt", "")
    vectors = _get_encoder().encode(chunks).tolist()
    client = _get_client()
    if not client.collection_exists(COLLECTION_NAME):
        client.create_collection(COLLECTION_NAME, vectors_config=VectorParams(size=len(vectors[0]), distance=Distance.COSINE))
    client.upsert(COLLECTION_NAME, points=[
        PointStruct(id=str(uuid.uuid5(uuid.NAMESPACE_URL, f"{source}:{i}")), vector=v, payload={"text": t, "source": source})
        for i, (t, v) in enumerate(zip(chunks, vectors))
    ])
    return len(chunks)
