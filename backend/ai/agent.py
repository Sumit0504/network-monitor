import os
from dotenv import load_dotenv
from langchain_ollama import ChatOllama

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://nexus_ollama:11434")

llm = ChatOllama(
    model="qwen2.5:1.5b",
    base_url=OLLAMA_BASE_URL,
    temperature=0,
    num_ctx=2048
)