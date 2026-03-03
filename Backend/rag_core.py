import os
from langchain_community.document_loaders import TextLoader, PyPDFLoader
from langchain_text_splitters import CharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaLLM


# Load LLM
llm = OllamaLLM(
    model="tinyllama",
    base_url="http://127.0.0.1:11434"
)


def load_vectorstore():
    folder = "data"
    documents = []

    if not os.path.exists(folder):
        return None

    for file in os.listdir(folder):
        path = os.path.join(folder, file)

        if file.endswith(".txt"):
            loader = TextLoader(path, encoding="utf-8")
            documents.extend(loader.load())

        elif file.endswith(".pdf"):
            loader = PyPDFLoader(path)
            documents.extend(loader.load())

    if not documents:
        return None

    splitter = CharacterTextSplitter(
        chunk_size=400,
        chunk_overlap=80
    )

    texts = splitter.split_documents(documents)

    from langchain_community.embeddings import HuggingFaceEmbeddings
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    return FAISS.from_documents(texts, embeddings)


vectorstore = load_vectorstore()


def answer_question(question: str) -> str:
    if vectorstore is None:
        return "No documents found."

    retriever = vectorstore.as_retriever(search_kwargs={"k": 3})
    docs = retriever.invoke(question)

    if not docs:
        return "No relevant information found."

    context = "\n\n".join([d.page_content for d in docs])

    prompt = f"""
You are a helpful assistant for Debre Berhan University (DBU).
Answer ONLY using the context below.

Context:
{context}

Question:
{question}

Answer:
"""

    return str(llm.invoke(prompt))