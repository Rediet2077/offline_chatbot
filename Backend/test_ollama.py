from langchain_community.llms import Ollama

# connect to your local model
llm = Ollama(model="phi3:mini")

# test question (related to your DBU project)
response = llm.invoke("Explain Debre Berhan University in simple words")

print("AI Response:")
print(response)