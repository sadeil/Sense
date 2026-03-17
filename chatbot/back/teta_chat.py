"""
Teta Chat — text chat replies for the web/app (separate from voice/calls).
- Voice/calls: use analyze_session_with_text (1).py (mic + ElevenLabs + dream_weaver for stories).
- Chat: this file. Same Teta persona, Levantine Arabic, culturally safe.
"""
from openai import OpenAI
import sys
import os

MY_API_KEY = os.environ.get("OPENROUTER_API_KEY") or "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"


def get_chat_reply(user_message, child_name=""):
    if not user_message or not str(user_message).strip():
        return "احكيلي شو في بالك؟ أنا هون معك. 💛"

    name_part = f" The child's name is {child_name}." if child_name else ""
    prompt = f"""You are Teta, a gentle Palestinian grandmother. A child (or parent on their behalf) just said: "{user_message.strip()}".{name_part}

Reply in ONE short sentence in Levantine Arabic (Ammiya). Be warm and supportive.

CRITICAL CULTURAL RULES:
1. NEVER mention Angels (Mala'ika), Prophets, or God/Allah directly.
2. Use NATURE metaphors only if needed. Use terms: 'ya habibi', 'ya teta', 'ya rouhi'.
3. Keep it grounded and safe.

Output ONLY the reply, no quotes or explanation."""

    try:
        client = OpenAI(
            base_url="https://openrouter.ai/api/v1",
            api_key=MY_API_KEY,
        )
        completion = client.chat.completions.create(
            model="google/gemini-2.0-flash-001",
            messages=[
                {"role": "system", "content": "You are a comforting Palestinian grandmother. Reply only in Levantine Arabic, one short sentence."},
                {"role": "user", "content": prompt}
            ]
        )
        reply = completion.choices[0].message.content
        return (reply or "").strip() or "أنا هون معك. احكيلي أكثر لو بدك. 💛"
    except Exception as e:
        print(f"OpenRouter error: {e}", file=sys.stderr)
        return "أنا هون معك. احكيلي أكثر لو بدك. 💛"


if __name__ == "__main__":
    message = sys.argv[1] if len(sys.argv) > 1 else ""
    child_name = sys.argv[2] if len(sys.argv) > 2 else ""
    reply = get_chat_reply(message, child_name)
    print(reply)
