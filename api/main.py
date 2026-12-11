from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import sys
import platform
import uuid
from .judge import check_grounding
from .reformulator import reformulate_query
from .logger import log_attempt

if platform.system() != "Windows":
    __import__('pysqlite3')
    sys.modules['sqlite3'] = sys.modules.pop('pysqlite3')
import chromadb
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer, CrossEncoder
from groq import Groq
from dotenv import load_dotenv
import pdfplumber
from langchain_text_splitters import RecursiveCharacterTextSplitter
import numpy as np


load_dotenv()

frontend_origins = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
if "*" in frontend_origins:
    raise ValueError("FRONTEND_ORIGINS must not include wildcard origins.")

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

client_db = chromadb.PersistentClient(path="./data/chromadb_rag")
collection = client_db.get_or_create_collection(name="my_pdf_docs")

all_data = collection.get()
chunks = all_data['documents']

reranker = CrossEncoder('cross-encoder/ms-marco-MiniLM-L-6-v2')
embed_model = SentenceTransformer('all-MiniLM-L6-v2')
groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class QueryRequest(BaseModel):
    question: str


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    contents = await file.read()
    temp_path = f"./data/{file.filename}"
    with open(temp_path, "wb") as f:
        f.write(contents)

    text = ""
    with pdfplumber.open(temp_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""

    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)
    new_chunks = splitter.split_text(text)

    embeddings = embed_model.encode(new_chunks).tolist()

    collection.add(
        documents=new_chunks,
        embeddings=embeddings,
        ids=[f"{file.filename}_chunk_{i}" for i in range(len(new_chunks))]
    )

    return {"message": f" {file.filename} processed!", "chunks": len(new_chunks)}


@app.get("/")
def home():
    return {"status": "Ask My Docs API is running!"}


def retrieve_and_rerank(query: str) -> list:
    all_data = collection.get()
    chunks = all_data['documents']

    tokenized = [c.lower().split() for c in chunks]
    bm25 = BM25Okapi(tokenized)
    bm25_scores = bm25.get_scores(query.lower().split())
    top_bm25 = [chunks[i] for i in np.argsort(bm25_scores)[::-1][:5]]

    vector_results = collection.query(query_texts=[query], n_results=5)
    vector_chunks = vector_results['documents'][0]

    combined = list(dict.fromkeys(top_bm25 + vector_chunks))

    pairs = [[query, chunk] for chunk in combined]
    scores = reranker.predict(pairs)
    ranked = sorted(zip(scores, combined), reverse=True)
    top_chunks = [chunk for _, chunk in ranked[:3]]

    return top_chunks


def generate_answer(query: str, top_chunks: list) -> str:
    context = "\n\n".join(top_chunks)
    prompt = f"""
Answer the question using ONLY the context below.
If answer is not in context, say "I don't know".
At the end mention which part of context you used.

Context:
{context}

Question: {query}
"""
    response = groq_client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content



@app.post("/ask")
def ask(request: QueryRequest):
    query = request.question
    session_id = str(uuid.uuid4())
    max_retries = 2
    score_threshold = 4

    final_answer = None
    final_score = None
    top_chunks = []

    for attempt in range(max_retries + 1):
        top_chunks = retrieve_and_rerank(query)
        answer = generate_answer(query, top_chunks)
        verdict = check_grounding(query, top_chunks, answer, groq_client)

        log_attempt(session_id, attempt, query, verdict["score"], verdict["reason"])

        final_answer = answer
        final_score = verdict["score"]

        if verdict["score"] >= score_threshold:
            break

        if attempt < max_retries:
            query = reformulate_query(query, top_chunks, groq_client)

    return {
        "question": request.question,
        "answer": final_answer,
        "confidence_score": final_score,
        "retries_used": attempt,
        "top_chunks": top_chunks
    }