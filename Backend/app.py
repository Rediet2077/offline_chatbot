import streamlit as st
from rag_core import answer_question

st.set_page_config(page_title="DBU RAG Chatbot", page_icon="🎓")

st.title("🎓 DBU RAG Chatbot")
st.write("Ask questions about your DBU documents")

query = st.text_input("🔎 Ask a question about DBU:")

if query:
    with st.spinner("Thinking... 🤖"):
        response = answer_question(query)
        st.subheader("📢 Answer:")
        st.write(response)