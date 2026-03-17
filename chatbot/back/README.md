# Chatbot back

Chat logic (Node) + Python scripts. The Express route lives in the main backend.

- **chatLogic.js** — `getReply(message, childName)` and fallback replies. Imported by `backend/chatbotRouter.js`.
- **teta_chat.py** — Text chat replies (OpenRouter, Teta persona).
- **dream_weaver.py** — One-sentence comforting story (used by voice flow).
- **analyze_session_with_text (1).py** — Voice/calls flow (mic, fear detection, story, ElevenLabs).
