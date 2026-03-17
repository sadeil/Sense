# Chatbot (Teta)

All chatbot-related code lives here, split into **front** and **back**.

- **`back/`** — Chat logic + Python scripts (no Express here so the backend can load it without extra deps).  
  - `chatLogic.js`: `getReply(message, childName)` and fallback replies; used by the backend router.  
  - `teta_chat.py`: Text chat replies (OpenRouter, Teta persona).  
  - `dream_weaver.py`: One-sentence comforting story (voice flow).  
  - `analyze_session_with_text (1).py`: Voice/calls flow (mic, fear detection, story, ElevenLabs).  
  The main backend mounts the route via `backend/chatbotRouter.js`, which imports `getReply` from `../chatbot/back/chatLogic.js`.

- **`front/`** — React chat UI  
  - `ChildChatBot.jsx` + `ChildChatBot.css`: Modal chat with voice toggle and “hear again”.  
  - `index.js`: Re-exports the component.  
  The frontend imports it with a relative path: `import ChildChatBot from '../../../chatbot/front/ChildChatBot.jsx'` in `ChildModePage.jsx`. Vite is configured so React/react-router-dom resolve from the frontend’s `node_modules`.
