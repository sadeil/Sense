import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import './ChildChatBot.css'

const BOT_NAME = 'Teta'
const WELCOME = `أهلاً! أنا تيتا 💛 احكيلي كيف حالك، أو شو يلي خوفك، وأنا هون معك.`
const WELCOME_CHILD = `مرحبا! أنا تيتا 💛 احكيلي شو تحس، أو إذا في شي خوفك، أنا هون معك.`
/** Short delay before showing bot reply so it feels like Teta is typing (~1s), not instant */
const TYPING_DELAY_MS = 1000

// --- API KEYS ---
const OPENROUTER_KEY = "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";
const ELEVENLABS_KEY = "sk_67d1e68bfbf1d19b749d161f1167d22da4e06712e51f1f7b";
const VOICE_ID = "jAAHNNqlbAX9iWjJPEtE";

function stripEmojis(str) {
  if (typeof str !== 'string') return ''
  return str.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|💛|🌟|📖|✨|🌈|🧸/gu, '').trim() || str
}

const ChildChatBot = ({ isOpen, onClose, child, isChildMode = false }) => {
  const navigate = useNavigate()
  const welcomeText = isChildMode ? WELCOME_CHILD : WELCOME
  
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [typing, setTyping] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  
  const [isListening, setIsListening] = useState(false)
  const [conversationState, setConversationState] = useState("INITIAL")
  const [hasGreeted, setHasGreeted] = useState(false)
  
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  useEffect(() => { scrollToBottom() }, [messages, typing])

  // --- ELEVENLABS AUDIO ENGINE ---
  const playElevenLabsAudio = async (text) => {
    if (!voiceOn) return;
    try {
      const elRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
        method: "POST",
        headers: { "xi-api-key": ELEVENLABS_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: stripEmojis(text),
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.4, similarity_boost: 0.8 }
        })
      });

      if (elRes.ok) {
        const audioBlob = await elRes.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        setSpeaking(true);
        audio.play();
        audio.onended = () => setSpeaking(false);
      }
    } catch (err) {
      console.error("Audio Playback Failed:", err);
    }
  }

  // --- INITIAL GREETING TRIGGER ---
  useEffect(() => {
    if (isOpen && !hasGreeted) {
      setMessages([{ role: 'bot', content: welcomeText, time: new Date(), hasCustomAudio: true }]);
      setHasGreeted(true);
      // Teta speaks immediately!
      playElevenLabsAudio(welcomeText); 
      setTimeout(() => inputRef.current?.focus(), 500);
    }
  }, [isOpen, hasGreeted, welcomeText, voiceOn])

  // --- MICROPHONE LOGIC ---
  const startListening = () => {
    if (isListening) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Please use Chrome for voice.");
    
    const rec = new SpeechRecognition();
    rec.lang = 'ar-JO'; 
    rec.interimResults = false;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      sendMessage(null, transcript); 
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    rec.start();
  }

  // --- THE BEAUTIFUL CONSOLE LOGGER ---
  const printDiagnosticLog = (emotion, transcript) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    console.log("%c--------------------------------------------------------------------------------", "color: #8b5cf6;");
    console.log(`%cTIME         | AI DIAGNOSIS         | TRANSCRIPT (Arabic)`, "font-weight: bold; color: #6366f1;");
    console.log("%c--------------------------------------------------------------------------------", "color: #8b5cf6;");
    
    let color = "color: gray;";
    if (emotion === "FEAR") color = "color: red; font-weight: bold;";
    if (emotion === "SAD") color = "color: blue; font-weight: bold;";
    
    console.log(`%c${timeStr}  | ${emotion.padEnd(20)} | ${transcript}`, color);
    console.log("%c--------------------------------------------------------------------------------", "color: #8b5cf6;");
  }

  // --- THE ALL-IN-ONE AI BRAIN ---
  const sendMessage = async (e, overrideText = null) => {
    if (e) e.preventDefault()
    const text = overrideText || (input || '').trim()
    if (!text || sending) return

    setMessages((prev) => [...prev, { role: 'user', content: text, time: new Date() }])
    setInput('')
    setSending(true)
    setTyping(true)

    try {
      let finalReply = "";
      let nextState = "DONE";
      let emotion = "NEUTRAL";

      // --- PHASE 1: EMOTION DETECTION ---
      if (conversationState === "INITIAL") {
        const checkPrompt = `Analyze this Arabic text spoken by a child: "${text}". 
        Classify their emotion into EXACTLY ONE word: FEAR, SAD, or NEUTRAL. 
        Do not output any other text or punctuation.`;
        
        const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${OPENROUTER_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.0-flash-001",
            messages: [{ role: "user", content: checkPrompt }],
            temperature: 0.0
          })
        });
        
        const aiData = await aiRes.json();
        const aiResponse = aiData.choices[0].message.content.trim().toUpperCase();
        
        if (aiResponse.includes("FEAR") || text.includes("خايف") || text.includes("صوت")) emotion = "FEAR";
        else if (aiResponse.includes("SAD") || text.includes("حزين") || text.includes("ببكي")) emotion = "SAD";
        
        // Output the Diagnostic Log to the Console!
        printDiagnosticLog(emotion, text);

        // --- BRANCHING LOGIC based on Emotion ---
        if (emotion === "FEAR") {
          console.log("🚨 FEAR DETECTED. ACTIVATING INTERVENTION...");
          finalReply = "يا قلبي، احكيلي شو يلي خوفك بالضبط؟";
          nextState = "FEAR_REASON";
        } 
        else if (emotion === "SAD") {
          console.log("💧 SADNESS DETECTED. SUGGESTING COPING TOOLS...");
          finalReply = "يا روحي لا تزعل، تيتا جنبك. شو رأيك نعمل تمرين تنفس المربع لترتاح؟ أو نرسم رسمة حلوة، أو نكتب بمذكراتنا شو حاسين؟";
          nextState = "INITIAL"; // Resets so they can answer
        } 
        else {
          // It's Neutral, just reply as Teta
          const normalPrompt = `You are a Palestinian grandmother (Teta). Child said: "${text}". Reply in ONE short comforting sentence in Levantine Arabic.
CRITICAL RULES — respond ONLY in Arabic:
1. Your entire response must be in Arabic script only (لا تكتب بالإنجليزية أبداً).
2. NO English words, letters, or translation.
3. NO transliteration (no Roman/Latin letters).
4. NO quotes, parentheses, or explanations. Output nothing but the Arabic reply.`;
          const chatRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: { "Authorization": `Bearer ${OPENROUTER_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "google/gemini-2.0-flash-001",
              messages: [{ role: "user", content: normalPrompt }]
            })
          });
          const chatData = await chatRes.json();
          finalReply = chatData.choices[0].message.content.trim();
          nextState = "INITIAL";
        }
      } 
      
      // --- PHASE 2: DREAM WEAVER (They are explaining their fear) ---
      else if (conversationState === "FEAR_REASON") {
        printDiagnosticLog("FEAR_EXPLANATION", text);
        console.log("✨ Generating magical story...");
        
        const storyPrompt = `You are a Palestinian grandmother. Child is scared of: "${text}". Write ONE sentence comforting them in Levantine Arabic.
CRITICAL: Your response must be ONLY in Arabic script (لا تكتب بالإنجليزية). Use NATURE metaphors (e.g. clouds, sky). NO ANGELS, NO RELIGION. Use "يا حبيبي". Do not include any English words or letters.`;
        const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${OPENROUTER_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-2.0-flash-001",
            messages: [{ role: "user", content: storyPrompt }]
          })
        });
        
        const aiData = await aiRes.json();
        finalReply = aiData.choices[0].message.content.trim();
        console.log(`📖 TETA AI SAYS: ${finalReply}`);
        nextState = "INITIAL";
      }

      // Short typing delay so the reply doesn't feel instant (~1s)
      await new Promise((r) => setTimeout(r, TYPING_DELAY_MS));

      setConversationState(nextState);
      setMessages((prev) => [...prev, { role: 'bot', content: finalReply, time: new Date(), hasCustomAudio: true }]);

      // Record for doctor view (Sense app only): when child is set, save exchange to backend
      if (child?.id && typeof fetch !== 'undefined') {
        try {
          const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
          if (token) {
            fetch('/api/chatbot/record', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ childId: child.id, message: text, reply: finalReply }),
            }).catch(() => {});
          }
        } catch (_) {}
      }

      // Teta speaks the generated reply
      playElevenLabsAudio(finalReply);

    } catch (err) {
      console.error("Chat Error:", err);
      const errorMsg = 'عفواً، صار خطأ بالاتصال. 💛';
      await new Promise((r) => setTimeout(r, TYPING_DELAY_MS));
      setMessages((prev) => [...prev, { role: 'bot', content: errorMsg, time: new Date(), hasCustomAudio: true }]);
      playElevenLabsAudio(errorMsg);
      if (child?.id && typeof fetch !== 'undefined') {
        try {
          const token = typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
          if (token) {
            fetch('/api/chatbot/record', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ childId: child.id, message: text, reply: errorMsg }),
            }).catch(() => {});
          }
        } catch (_) {}
      }
    } finally {
      setSending(false)
      setTyping(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className={`chatbot-overlay ${isChildMode ? 'chatbot-overlay--child' : ''}`} onClick={onClose}>
      <div className={`chatbot-modal ${isChildMode ? 'chatbot-modal--child' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="chatbot-header">
          <div className="chatbot-header-left">
            <span className="chatbot-avatar">{isChildMode ? '💛' : '🧸'}</span>
            <div>
              <h2 className="chatbot-title">{isChildMode ? `${BOT_NAME} معك!` : `${BOT_NAME} – Comfort Chat`}</h2>
            </div>
          </div>
          <div className="chatbot-header-actions">
            <button type="button" className="chatbot-close" onClick={onClose}>×</button>
          </div>
        </div>

        <div className="chatbot-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chatbot-bubble chatbot-bubble--${m.role}`}>
              {m.role === 'bot' && <span className="chatbot-bubble-avatar">💛</span>}
              <div className="chatbot-bubble-content">
                <div className="chatbot-bubble-text">{m.content}</div>
                <div className="chatbot-bubble-meta">
                  <span className="chatbot-bubble-time">
                    {m.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {typing && (
            <div className="chatbot-bubble chatbot-bubble--bot">
              <span className="chatbot-bubble-avatar">💛</span>
              <div className="chatbot-typing"><span></span><span></span><span></span></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chatbot-form" onSubmit={(e) => sendMessage(e)}>
          <button
            type="button"
            className={`chatbot-mic ${isListening ? 'listening' : ''}`}
            onClick={(e) => {
              e.preventDefault(); 
              startListening();
            }}
            title="اضغط وتحدث مع تيتا"
            disabled={sending}
          >
            {isListening ? '🎙️...' : '🎤'}
          </button>
          
          <input
            ref={inputRef}
            type="text"
            className="chatbot-input"
            placeholder={isListening ? 'تيتا عم تسمعك...' : 'اكتب رسالتك أو احكي...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending || isListening}
          />
          <button type="submit" className="chatbot-send" disabled={sending || !input.trim()}>
            {sending ? '...' : '➤'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ChildChatBot