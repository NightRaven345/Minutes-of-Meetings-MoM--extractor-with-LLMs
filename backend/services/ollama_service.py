import os
import requests
import json
from dotenv import load_dotenv

load_dotenv(override=True)

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1")
OLLAMA_API_KEY = os.getenv("OLLAMA_API_KEY", "")

def clean_json_string(s: str) -> str:
    s = s.strip()
    if s.startswith("```json"):
        s = s[7:]
    elif s.startswith("```"):
        s = s[3:]
    if s.endswith("```"):
        s = s[:-3]
    return s.strip()

def extract_meeting_data(transcript: str, title: str) -> dict:
    """
    Sends the transcript to Ollama and returns a structured JSON dictionary.
    """
    system_prompt = """
    You are an AI meeting assistant. Your task is to extract structured information from meeting transcripts.
    You MUST output valid JSON only. Do not include markdown formatting or explanations.
    
    The JSON structure MUST match this exactly:
    {
      "summary": "A brief summary of the meeting",
      "decisions": [
        "Decision 1",
        "Decision 2"
      ],
      "action_items": [
        {
          "task": "Task description",
          "owner": "Name of person responsible",
          "due_date": "YYYY-MM-DD",
          "priority": "High/Medium/Low"
        }
      ],
      "risks": [
        "Risk 1",
        "Risk 2"
      ]
    }
    
    If due_date or priority is not mentioned, use null. If an array is empty, use [].
    """

    prompt = f"Meeting Title: {title}\n\nTranscript:\n{transcript}"

    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "system": system_prompt,
        "stream": False,
        "format": "json"
    }

    headers = {
        "Content-Type": "application/json"
    }
    if OLLAMA_API_KEY:
        headers["Authorization"] = f"Bearer {OLLAMA_API_KEY}"

    try:
        response = requests.post(f"{OLLAMA_BASE_URL}/api/generate", json=payload, headers=headers, timeout=120)
        response.raise_for_status()
        data = response.json()
        
        response_text = data.get("response", "{}")
        
        # Clean the response string from markdown formatting backticks
        cleaned_text = clean_json_string(response_text)
        
        # Ensure it parses as JSON
        parsed_json = json.loads(cleaned_text)
        return parsed_json
    except Exception as e:
        print(f"Error calling Ollama: {e}")
        # Return empty structured data in case of failure
        return {
            "summary": "Error extracting data from AI.",
            "decisions": [],
            "action_items": [],
            "risks": []
        }
