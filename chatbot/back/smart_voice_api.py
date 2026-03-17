import sys
import json
import base64
import requests
import os
from openai import OpenAI
import dream_weaver
import teta_chat

# --- CONFIGURATION ---
OPENROUTER_KEY = os.environ.get("OPENROUTER_API_KEY") or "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"
ELEVENLABS_KEY = "sk_67d1e68bfbf1d19b749d161f1167d22da4e06712e51f1f7b" # ⚠️ DO NOT FORGET TO PASTE THIS
VOICE_ID = "jAAHNNqlbAX9iWjJPEtE"

def generate_audio_base64(text):
    """Hits ElevenLabs API and returns the MP3 as a string to send to the website."""
    if "PASTE" in ELEVENLABS_KEY:
        return None
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE_ID}"
    headers = {"xi-api-key": ELEVENLABS_KEY, "Content-Type": "application/json"}
    data = {
        "text": text, 
        "model_id": "eleven_multilingual_v2", 
        "voice_settings": {"stability": 0.4, "similarity_boost": 0.8}
    }
    try:
        resp = requests.post(url, json=data, headers=headers)
        if resp.status_code == 200:
            return base64.b64encode(resp.content).decode('utf-8')
    except Exception as e:
        pass
    return None

def get_emotion(text):
    """Replaces librosa. Asks OpenRouter to detect emotion strictly."""
    client = OpenAI(base_url="https://openrouter.ai/api/v1", api_key=OPENROUTER_KEY)
    prompt = f'Analyze this Arabic text spoken by a child: "{text}". Classify emotion into EXACTLY ONE word: FEAR, SAD, or NEUTRAL.'
    try:
        comp = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.0
        )
        return comp.choices[0].message.content.strip().upper()
    except:
        return "NEUTRAL"

def process_request(text, state):
    if not text:
        reply = "احكيلي شو في بالك؟ أنا هون معك. 💛"
        return {"status": "DONE", "reply": reply, "audio_b64": generate_audio_base64(reply)}

    # PHASE 1: Initial Listening
    if state == "INITIAL":
        emo = get_emotion(text)
        
        if "FEAR" in emo:
            reply = "يا قلبي، احكيلي شو يلي خوفك بالضبط؟"
            return {"status": "ASK_WHY", "reply": reply, "audio_b64": generate_audio_base64(reply)}
            
        elif "SAD" in emo:
            reply = "يا روحي لا تزعل، أنا جنبك. تحب أحكيلك قصة؟"
            return {"status": "DONE", "reply": reply, "audio_b64": generate_audio_base64(reply)}
            
        else:
            # Normal chat via your existing teta_chat logic
            reply = teta_chat.get_chat_reply(text)
            return {"status": "DONE", "reply": reply, "audio_b64": generate_audio_base64(reply)}

    # PHASE 2: Child is explaining their fear (The Dream Weaver Trap)
    elif state == "FEAR_REASON":
        reply = dream_weaver.generate_story(text)
        return {"status": "DONE", "reply": reply, "audio_b64": generate_audio_base64(reply)}

if __name__ == "__main__":
    # Force UTF-8 so Node.js reads the Arabic characters properly
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        text = sys.argv[1] if len(sys.argv) > 1 else ""
        state = sys.argv[2] if len(sys.argv) > 2 else "INITIAL"
        result = process_request(text, state)
        print(json.dumps(result, ensure_ascii=False))
    except Exception as e:
        print(json.dumps({"status": "DONE", "reply": "عفواً، أنا هون معك.", "audio_b64": None}, ensure_ascii=False))