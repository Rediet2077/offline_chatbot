import os
from typing import List

try:
    from langchain_community.document_loaders import TextLoader, PyPDFLoader
    from langchain_text_splitters import CharacterTextSplitter
    from langchain_community.vectorstores import FAISS
    from langchain_ollama import OllamaLLM
except Exception:
    # Imports may fail if dependencies are missing; functions will raise later.
    TextLoader = PyPDFLoader = CharacterTextSplitter = FAISS = None
    OllamaLLM = None

# Module-level cache
_vectorstore = None
_llm = None


def _load_embeddings():
    try:
        from langchain_community.embeddings import HuggingFaceEmbeddings
        return HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    except Exception:
        try:
            from langchain_community.embeddings import OllamaEmbeddings
            return OllamaEmbeddings(model="phi3:mini")
        except Exception:
            raise


def load_vectorstore(data_folder: str = "data"):
    global _vectorstore
    if _vectorstore is not None:
        return _vectorstore

    if TextLoader is None:
        raise RuntimeError("Missing langchain dependencies for loading documents")

    documents = []
    if os.path.exists(data_folder):
        for file in os.listdir(data_folder):
            file_path = os.path.join(data_folder, file)
            if file.endswith(".txt"):
                loader = TextLoader(file_path, encoding="utf-8")
                documents.extend(loader.load())
            elif file.endswith(".pdf"):
                loader = PyPDFLoader(file_path)
                documents.extend(loader.load())

    if len(documents) == 0:
        _vectorstore = None
        return None

    splitter = CharacterTextSplitter(chunk_size=300, chunk_overlap=50)
    texts = splitter.split_documents(documents)
    embeddings = _load_embeddings()
    _vectorstore = FAISS.from_documents(texts, embeddings)
    return _vectorstore


def _init_llm():
    global _llm
    if _llm is not None:
        return _llm
    if OllamaLLM is None:
        raise RuntimeError("Missing Ollama LLM dependency")
    # Try a few common model names; adjust as needed for your system
    candidates = ["phi3:mini", "phi3:tiny", "llama3:latest"]
    for m in candidates:
        try:
            _llm = OllamaLLM(model=m)
            return _llm
        except Exception:
            continue
    raise RuntimeError("Failed to initialize an Ollama LLM")


def _retrieve_docs(retriever, query: str):
    # Support variations across vectorstore implementations
    if hasattr(retriever, "invoke"):
        return retriever.invoke(query)
    if hasattr(retriever, "get_relevant_documents"):
        return retriever.get_relevant_documents(query)
    if hasattr(retriever, "retrieve"):
        return retriever.retrieve(query)
    return []


def answer_question(question: str) -> str:
    """Return a text answer for `question` using the RAG pipeline.

    Raises RuntimeError if dependencies or data are missing.
    """
    vs = load_vectorstore()
    if vs is None:
        return "⚠️ No documents found in 'data' folder."

    retriever = vs.as_retriever(search_kwargs={"k": 3})
    docs = _retrieve_docs(retriever, question)
    if not docs:
        return "No relevant information found in documents."

    context = "\n\n".join(getattr(d, "page_content", str(d)) for d in docs)
    llm = _init_llm()
    prompt = f"""
You are a helpful assistant for Debre Berhan University (DBU).
Answer ONLY using the context below.

Context:
{context}

Question: {question}
Answer:
"""
    res = llm.invoke(prompt)
    return str(res)
