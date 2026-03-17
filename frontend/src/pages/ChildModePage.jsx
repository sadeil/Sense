import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Background from '../components/Background/Background'
import Robot from '../components/Robot/Robot'
import EmotionDemo from '../components/EmotionDemo/EmotionDemo'
import ChildChatBot from '../../../chatbot/front/ChildChatBot.jsx'
import './ChildModePage.css'

// اقتباسات حلوة ومشجعة — تظهر عشوائياً كل ما يفتح الطفل الوضع
const QUOTES = [
  { text: 'أنت أقوى مما تظن، وأروع مما تعرف. 🌟', emoji: '✨' },
  { text: 'كل يوم فرصة جديدة ليكون قلبك سعيداً. 💛', emoji: '🌻' },
  { text: 'مشاعرك مهمة، وصوتك يسمع. 💬', emoji: '🦋' },
  { text: 'أنت بطل قصتك، وكل خطوة صغيرة تصنع الفرق. 🦸', emoji: '⭐' },
  { text: 'لا بأس أن تحس بأي شيء — هذا ما يجعلك إنساناً رائعاً. 🤗', emoji: '💫' },
  { text: 'النجوم تلمع من أجلك. أنت خاص. 🌟', emoji: '🌙' },
  { text: 'يومك سيكون جميلاً إذا بدأته بابتسامة. 😊', emoji: '🌈' },
  { text: 'أنت كنز. لا تنسَ ذلك أبداً. 👑', emoji: '💎' },
  { text: 'الشجاعة أن تعرف أنك خائف وتكمل. أنت شجاع. 🦁', emoji: '🔥' },
  { text: 'احكي، العب، احلم — هذا مكانك الآمن. 🏠', emoji: '🧸' },
  { text: 'كل شعور عابر. والسعادة قادمة. ☀️', emoji: '🌤️' },
  { text: 'أنت محبوب. تذكر هذا كل يوم. 💕', emoji: '🫶' },
  { text: 'الأحلام تبدأ بخطوة صغيرة. أنت على الطريق. 🚀', emoji: '🎯' },
  { text: 'اليوم سيكون يومك. استمتع به! 🎉', emoji: '🎈' },
  { text: 'قلبك جميل. حافظ عليه. 💖', emoji: '🌸' },
  { text: 'لا أحد مثلك. هذا سر قوتك. 🌟', emoji: '⚡' },
  { text: 'تنفس، استرخِ، أنت في أمان. 🌿', emoji: '🍃' },
  { text: 'العالم أفضل لأنك فيه. 🌍', emoji: '💫' },
  { text: 'كل صباح بداية جديدة. ابدأ من هنا. ☀️', emoji: '🌅' },
  { text: 'أنت رائع كما أنت. لا تغيّر نفسك لأحد. 🦋', emoji: '✨' },
]

const ChildModePage = () => {
  const { childId } = useParams()
  const navigate = useNavigate()
  const [child, setChild] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showPinPrompt, setShowPinPrompt] = useState(false)
  const [showEmotionDemo, setShowEmotionDemo] = useState(false)
  const [showChatBot, setShowChatBot] = useState(false)
  const [showShop, setShowShop] = useState(false) // Gift Shop Modal
  const [coins, setCoins] = useState(0) // Global Coins State
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [parentPin] = useState('1234')
  const [upcomingSession, setUpcomingSession] = useState(null)
  // اقتباس عشوائي مختلف كل مرة يفتح فيها الصفحة
  const dailyQuote = useMemo(() => QUOTES[Math.floor(Math.random() * QUOTES.length)], [childId])

  // --- COIN SYNC ENGINE ---
  // Constantly checks localStorage so when the child comes back from the iframe, the stars update!
  useEffect(() => {
    const syncCoins = () => {
      const savedCoins = parseInt(localStorage.getItem('child_coins') || '0', 10);
      setCoins(savedCoins);
    }
    syncCoins();
    const interval = setInterval(syncCoins, 1000);
    return () => clearInterval(interval);
  }, [])

  useEffect(() => {
    fetchChild()
  }, [childId])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token || !childId) return
    fetch(`/api/sessions/child/${childId}/upcoming`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && (data.status === 'scheduled' || data.status === 'confirmed') && data.scheduledDate && data.scheduledTime) {
          try {
            const parts = String(data.scheduledDate).split('-').map(Number)
            if (parts.length >= 3) {
              const sessionDate = new Date(parts[0], parts[1] - 1, parts[2])
              const today = new Date()
              today.setHours(0, 0, 0, 0)
              sessionDate.setHours(0, 0, 0, 0)
              if (sessionDate >= today) setUpcomingSession(data)
              else setUpcomingSession(null)
            } else {
              setUpcomingSession(null)
            }
          } catch {
            setUpcomingSession(null)
          }
        } else {
          setUpcomingSession(null)
        }
      })
      .catch(() => setUpcomingSession(null))
  }, [childId])

  const fetchChild = async () => {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) return navigate('/sign-in')
      const response = await fetch(`/api/children/${childId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setChild(data)
      } else {
        setChild(null)
      }
    } catch (err) {
      setChild(null)
    } finally {
      setLoading(false)
    }
  }

  const handleExit = () => setShowPinPrompt(true)

  const handlePinSubmit = (e) => {
    e.preventDefault()
    if (pin === parentPin) navigate('/dashboard')
    else {
      setError('الرمز غير صحيح. حاول مرة أخرى.')
      setPin('')
    }
  }

  // --- BUY GIFT LOGIC ---
  const buyGift = (itemName, cost) => {
    if (coins >= cost) {
      const newBalance = coins - cost;
      localStorage.setItem('child_coins', newBalance);
      setCoins(newBalance);
      alert(`مبروك! 🎉 اشتريت ${itemName}. استمتع فيها!`);
    } else {
      alert(`عفواً يا بطل! تحتاج إلى ${cost} نجمة 🌟 لشراء هذا. العب أكثر لتجمع النجوم!`);
    }
  }

  if (loading) return <div className="loading" dir="rtl">جاري التحميل...</div>
  if (!child) return <div className="child-mode-page" dir="rtl"></div>

  return (
    <div className="child-mode-page" dir="rtl">
      <Background />
      
      <div className="child-mode-header" style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 2rem' }}>
        <button className="exit-btn" onClick={handleExit}>
          🔒 الخروج من وضع الطفل
        </button>
        {/* STAR COUNTER IN HEADER */}
        <div style={{ background: 'white', padding: '0.5rem 1.5rem', borderRadius: '50px', fontWeight: 'bold', fontSize: '1.2rem', color: '#b45309', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', border: '2px solid #fcd34d' }}>
          نجومي: {coins} 🌟
        </div>
      </div>

      <main className="child-mode-content">
        {/* اقتباس واو — أول ما يشوفه الطفل */}
        <div className="child-daily-quote" role="complementary" aria-label="اقتباس اليوم">
          <span className="child-daily-quote-emoji">{dailyQuote.emoji}</span>
          <p className="child-daily-quote-text">{dailyQuote.text}</p>
        </div>
        {upcomingSession && (
          <div className="child-upcoming-session-card">
            <div className="child-upcoming-session-icon">📅</div>
            <div className="child-upcoming-session-text">
              <strong>عندك جلسة مع د. {upcomingSession.doctorName || 'الطبيب'}</strong>
              <span>
                {new Date(upcomingSession.scheduledDate + 'T12:00:00').toLocaleDateString('ar-EG', { weekday: 'long', month: 'long', day: 'numeric' })} الساعة {upcomingSession.scheduledTime}
              </span>
            </div>
          </div>
        )}
        <div className="child-greeting">
          <button type="button" className="child-avatar-button" onClick={() => setShowEmotionDemo(true)}>
            <span className="child-avatar-circle">{child.avatar || '🧸'}</span>
          </button>
          <h1>أهلاً يا {child.name} <span className="star">🌟</span></h1>
        </div>

        <div className="child-features">
          {/* 1. THE SIGNAL ANALYSIS */}
          <button
            type="button"
            className="feature-card feature-card-feeling"
            onClick={() => setShowEmotionDemo(true)}
          >
            <div className="feature-icon">📶</div>
            <div className="feature-title">إشارة الجلسة</div>
            <div className="feature-sub">إشارة سلوكية قصيرة — ليست تشخيصاً طبياً</div>
          </button>

          {/* 2. TETA CHAT */}
          <button
            type="button"
            className="feature-card feature-card-chatbot"
            onClick={() => setShowChatBot(true)}
          >
            <div className="feature-icon feature-icon-chatbot">💬</div>
            <div className="feature-title">احكي مع تيتا</div>
            <div className="feature-sub">احكيلي شو حاسس أو شو مخوفك</div>
          </button>

          {/* 3. DREAM WEAVER */}
          <button
            type="button"
            className="feature-card feature-card-activities"
            onClick={() => navigate(`/child-mode/${childId}/activities`)}
          >
            <div className="feature-icon">✨</div>
            <div className="feature-title">صانع الأحلام</div>
            <div className="feature-sub">مساحة آمنة، تنفس، مذكرات، رسم (اكسب نجوم!)</div>
          </button>

          {/* 4. GIFT SHOP */}
          <button
            type="button"
            className="feature-card"
            style={{ background: 'linear-gradient(135deg, #fef08a 0%, #fde047 100%)', border: '2px solid #facc15' }}
            onClick={() => setShowShop(true)}
          >
            <div className="feature-icon">🎁</div>
            <div className="feature-title" style={{ color: '#854d0e' }}>متجر الهدايا</div>
            <div className="feature-sub" style={{ color: '#a16207' }}>استبدل نجومك بهدايا رائعة!</div>
          </button>
        </div>
        
        <Robot />
      </main>

      {/* THE GIFT SHOP MODAL */}
      {showShop && (
        <div className="modal-overlay" onClick={() => setShowShop(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 3000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ background: 'white', borderRadius: '24px', padding: '2rem', width: '90%', maxWidth: '500px', textAlign: 'center' }}>
            <h2 style={{ color: '#d97706', fontSize: '2rem', margin: '0 0 1rem 0' }}>متجر الهدايا 🎁</h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>رصيدك الحالي: <strong>{coins} 🌟</strong></p>
            
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '2px solid #e2e8f0' }}>
                <div style={{ fontSize: '1.5rem' }}>👑 تاج البطل</div>
                <button onClick={() => buyGift('تاج البطل', 20)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>20 🌟</button>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '2px solid #e2e8f0' }}>
                <div style={{ fontSize: '1.5rem' }}>🦸‍♂️ ملصق سوبرمان</div>
                <button onClick={() => buyGift('ملصق سوبرمان', 50)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>50 🌟</button>
              </div>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '2px solid #e2e8f0' }}>
                <div style={{ fontSize: '1.5rem' }}>🎨 ألوان سحرية إضافية</div>
                <button onClick={() => buyGift('ألوان سحرية إضافية', 100)} style={{ background: '#f59e0b', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer' }}>100 🌟</button>
              </div>
            </div>

            <button onClick={() => setShowShop(false)} style={{ marginTop: '2rem', background: '#e2e8f0', color: '#475569', border: 'none', padding: '0.8rem 2rem', borderRadius: '50px', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 'bold' }}>إغلاق المتجر</button>
          </div>
        </div>
      )}

      {showEmotionDemo && <EmotionDemo childName={child.name} onClose={() => setShowEmotionDemo(false)} />}
      <ChildChatBot isOpen={showChatBot} onClose={() => setShowChatBot(false)} child={child} isChildMode />

      {showPinPrompt && (
        <div className="pin-modal-overlay" onClick={() => setShowPinPrompt(false)}>
          <div className="pin-modal" onClick={(e) => e.stopPropagation()}>
            <h2>أدخل رمز الأهل</h2>
            <form onSubmit={handlePinSubmit}>
              <input type="password" className="pin-input" value={pin} onChange={(e) => { setPin(e.target.value); setError(''); }} maxLength="4" autoFocus />
              <div className="pin-actions">
                <button type="submit" className="btn btn-primary">تأكيد</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChildModePage