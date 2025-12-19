import os
import time
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
print(f"API Key found: {api_key[:5]}...{api_key[-5:] if api_key else 'None'}")

if not api_key:
    print("ERROR: No API Key found in .env")
    exit(1)

client = Groq(api_key=api_key)

print("Sending test request to Groq (llama-3.3-70b-versatile)...")
start = time.time()
try:
    completion = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": "Hello, simply reply with 'Connected'."}],
        temperature=0.1
    )
    duration = time.time() - start
    print(f"Success! Response: {completion.choices[0].message.content}")
    print(f"Duration: {duration:.2f} seconds")
except Exception as e:
    print(f"FAILED: {e}")
