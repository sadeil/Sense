import React, { useEffect, useRef, useState } from 'react'
import './EmotionDemo.css'

/* CONFIGURATION & CONSTANTS 
*/
const EMOJI_MAP = {
  happy: '😊',
  sad: '😢',
  angry: '😠',
  surprised: '😲',
  neutral: '😐',
  fearful: '😟',
  disgusted: '😖',
}

const NEGATIVE_THRESHOLD = 0.18

/* HELPER: Pick dominant expression with priority for negative emotions 
*/
function pickTopExpression(expressions) {
  const ex = expressions || {}
  if (!Object.keys(ex).length) return { label: 'neutral', score: 0, emoji: '🙂' }

  const sad = ex.sad || 0
  const fearful = ex.fearful || 0
  const angry = ex.angry || 0
  const disgusted = ex.disgusted || 0
  
  // Custom stress score calculation
  const stressedScore = fearful + angry
  const maxNegative = Math.max(sad, fearful, angry, disgusted)

  // Priority checks for distress signals
  if (maxNegative >= NEGATIVE_THRESHOLD) {
    if (sad >= 0.18 && sad >= fearful && sad >= angry) {
      return { label: 'sad', score: sad, emoji: '😢' }
    }
    if (stressedScore >= 0.22) {
      return { label: 'stressed', score: Math.min(1, stressedScore), emoji: '😟' }
    }
    if (fearful >= 0.18 && fearful >= angry) {
      return { label: 'fearful', score: fearful, emoji: '😟' }
    }
    if (angry >= 0.18) {
      return { label: 'angry', score: angry, emoji: '😠' }
    }
    if (disgusted >= 0.2) {
      return { label: 'disgusted', score: disgusted, emoji: '😖' }
    }
  }

  // Fallback to highest raw score
  const entries = Object.entries(ex)
  entries.sort((a, b) => b[1] - a[1])
  const [topLabel, topScore] = entries[0]
  return {
    label: topLabel,
    score: topScore,
    emoji: EMOJI_MAP[topLabel] || '🙂'
  }
}

// Helper: Ensure value is between 0 and 1
function clamp01(x) {
  return Math.max(0, Math.min(1, x))
}

// Helper: Safe Average to prevent NaN
function safeAvg(arr) {
  if (!arr || arr.length === 0) return 0
  const sum = arr.reduce((acc, curr) => acc + (Number(curr) || 0), 0)
  return sum / arr.length
}

/* MAIN COMPONENT 
*/
export default function EmotionDemo({ childName = 'Star', onClose, onSessionComplete }) {
  // --- Refs ---
  const videoRef = useRef(null)
  const canvasRef = useRef(null) 
  const intervalRef = useRef(null)
  const lastBoxRef = useRef(null)
  const touchCounterRef = useRef(0) // New: For debouncing alert
  
  // EMA (Exponential Moving Average) state for smoothing
  const emaRef = useRef({
    happy: 0, sad: 0, angry: 0, surprised: 0, neutral: 0, fearful: 0, disgusted: 0,
  })

  const sessionSamplesRef = useRef([])
  const sessionRunningRef = useRef(false)

  // --- State ---
  const [faceApiReady, setFaceApiReady] = useState(false)
  const [modelError, setModelError] = useState(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  
  // Live Metrics
  const [emoji, setEmoji] = useState('🙂')
  const [label, setLabel] = useState('loading')
  const [score, setScore] = useState(0)
  
  // Alert State
  const [touchAlert, setTouchAlert] = useState(false) 
  
  // Session State
  const [sessionRunning, setSessionRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [clinicalReport, setClinicalReport] = useState(null) 

  // --- 1. Load Models ---
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const mod = await import('face-api.js')
        const faceapi = mod.default || mod
        
        const MODEL_BASE = '/models'
        const CDN_BASE = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js-models@master'
        
        try {
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_BASE),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_BASE),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_BASE) 
          ])
        } catch (localErr) {
          await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(`${CDN_BASE}/tiny_face_detector`),
            faceapi.nets.faceExpressionNet.loadFromUri(`${CDN_BASE}/face_expression`),
            faceapi.nets.faceLandmark68Net.loadFromUri(`${CDN_BASE}/face_landmark_68`)
          ])
        }
        
        if (!cancelled) {
          window.__faceapi = faceapi
          setFaceApiReady(true)
          setLabel('ready')
        }
      } catch (e) {
        console.warn('Face API models error:', e)
        if (!cancelled) setModelError(e.message || 'Models failed')
      }
    })()
    return () => {
      cancelled = true
      stopLoop()
    }
  }, [])

  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [])

  function stopLoop() {
    if (intervalRef.current) clearInterval(intervalRef.current)
    intervalRef.current = null
  }

  // --- 2. Camera Logic ---
  async function startCamera() {
    setCameraError(null)
    const v = videoRef.current
    if (!v) return
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640, min: 320 },
          height: { ideal: 480, min: 240 },
        },
        audio: false,
      })
      v.srcObject = stream
      v.muted = true
      v.playsInline = true
      
      await new Promise((resolve) => {
        v.onloadeddata = () => resolve()
        v.play()
      })
      
      setCameraOn(true)
      if (window.__faceapi) startLoop()
    } catch (e) {
      setLabel('Camera denied')
      setCameraError(e.message || 'Permission denied or camera not found')
    }
  }

  function stopCamera() {
    stopLoop()
    const v = videoRef.current
    if (v?.srcObject) {
      v.srcObject.getTracks().forEach((t) => t.stop())
      v.srcObject = null
    }
    setCameraOn(false)
    setTouchAlert(false)
  }

  // --- 3. Detection Loop ---
  function startLoop() {
    stopLoop()
    const faceapi = window.__faceapi
    if (!faceapi) return

    intervalRef.current = setInterval(async () => {
      const v = videoRef.current
      const canvas = canvasRef.current
      if (!v || !v.srcObject || v.readyState < 2) return

      // Detect Face + Landmarks
      const det = await faceapi
        .detectSingleFace(v, new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
        .withFaceLandmarks()
        .withFaceExpressions()

      // Canvas Draw
      if (canvas) {
        const displaySize = { width: v.videoWidth, height: v.videoHeight }
        faceapi.matchDimensions(canvas, displaySize)
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        if (det) {
          const resizedDet = faceapi.resizeResults(det, displaySize)
          const landmarks = resizedDet.landmarks
          const points = landmarks.positions
          
          // Draw Green Dots
          ctx.fillStyle = '#00ff00'
          points.forEach(p => {
            ctx.beginPath()
            ctx.arc(p.x, p.y, 2, 0, 2 * Math.PI)
            ctx.fill()
          })

          // Simulated Shoulders
          const jaw = landmarks.getJawOutline()
          const leftJaw = jaw[0]
          const rightJaw = jaw[16]
          
          ctx.fillStyle = '#00ff00'
          ctx.beginPath()
          ctx.arc(leftJaw.x - 40, leftJaw.y + 60, 4, 0, 2 * Math.PI)
          ctx.arc(rightJaw.x + 40, rightJaw.y + 60, 4, 0, 2 * Math.PI)
          ctx.fill()
          
          ctx.strokeStyle = 'rgba(0, 255, 0, 0.5)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(leftJaw.x, leftJaw.y); ctx.lineTo(leftJaw.x - 40, leftJaw.y + 60);
          ctx.moveTo(rightJaw.x, rightJaw.y); ctx.lineTo(rightJaw.x + 40, rightJaw.y + 60);
          ctx.stroke()
        }
      }

      if (!det) {
        setEmoji('❓')
        setLabel('Scanning...')
        setScore(0)
        // Reset counter if no face seen
        touchCounterRef.current = 0 
        setTouchAlert(false)
        return
      }

      // Smooth Expressions
      const alpha = 0.5
      const ex = det.expressions || {}
      const ema = emaRef.current
      for (const k of Object.keys(ema)) {
        ema[k] = (1 - alpha) * ema[k] + alpha * (ex[k] ?? 0)
      }

      const top = pickTopExpression(ema)
      setEmoji(top.emoji)
      setLabel(top.label)
      setScore(top.score)

      // Calculate Motion
      let motion = 0
      if (det.detection?.box) {
        const box = det.detection.box
        const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
        const lastBox = lastBoxRef.current
        
        if (lastBox) {
          const dx = center.x - (lastBox.x + lastBox.width/2)
          const dy = center.y - (lastBox.y + lastBox.height/2)
          const dist = Math.sqrt(dx*dx + dy*dy)
          motion = clamp01(dist / 25)
        }
        lastBoxRef.current = box
      }

      // --- FIXED ALERT LOGIC (Debounced) ---
      // We only alert if detection confidence drops significantly (obscured) 
      // WHILE high motion is occurring, OR if motion is erratic.
      // We require 5 consecutive frames of this state to trigger the alert.
      
      const isLowConfidence = det.detection.score < 0.75 
      const isHighMotion = motion > 0.15
      
      // Condition: Moving face + low confidence (likely hand covering)
      const likelyTouching = (isLowConfidence && isHighMotion) || (motion > 0.4)

      if (likelyTouching) {
        touchCounterRef.current += 1
      } else {
        // Decay counter slowly to avoid flickering off too fast
        touchCounterRef.current = Math.max(0, touchCounterRef.current - 1)
      }

      // Trigger threshold: 5 consecutive frames (approx 0.5s)
      const showAlert = touchCounterRef.current > 4
      setTouchAlert(showAlert)

      // Record Session Data
      if (sessionRunningRef.current) {
        const negEmotion = clamp01(
          (ema.sad || 0) + (ema.fearful || 0) + (ema.angry || 0) + (ema.disgusted || 0) * 0.5
        )
        const happy = clamp01(ema.happy || 0)
        
        sessionSamplesRef.current.push({ 
          noFace: 0, 
          negEmotion, 
          happy, 
          motion, 
          touching: showAlert ? 1 : 0 
        })
      }
    }, 100) 
  }

  // --- 4. Session Logic ---
  async function startSession30s() {
    if (!cameraOn || !faceApiReady) return
    sessionRunningRef.current = true
    setSessionRunning(true)
    setProgress(0)
    setShowResult(false)
    sessionSamplesRef.current = []
    
    // Reset counters
    touchCounterRef.current = 0
    
    const start = Date.now()
    const duration = 15000 
    
    const progTimer = setInterval(() => {
      const p = (Date.now() - start) / duration
      setProgress(Math.min(1, p))
    }, 100)

    setTimeout(() => {
      clearInterval(progTimer)
      sessionRunningRef.current = false
      setProgress(1)
      setSessionRunning(false)
      stopCamera() 

      // Pass the collected samples to the report generator
      generateClinicalReport(sessionSamplesRef.current)
    }, duration)
  }

  function generateClinicalReport(samples) {
    // Safety check: if no samples, provide a fallback array with 0s
    const safeSamples = samples && samples.length > 0 ? samples : [{ negEmotion: 0, motion: 0, touching: 0, happy: 0 }]

    // Calculate raw metrics using SAFE Average
    const negAvg = safeAvg(safeSamples.map((s) => s.negEmotion))
    const motionAvg = safeAvg(safeSamples.map((s) => s.motion))
    const touchFreq = safeAvg(safeSamples.map((s) => s.touching)) 
    const happyAvg = safeAvg(safeSamples.map((s) => s.happy))

    // Clinical Logic
    let signalLevel = 'Low'
    let summary = 'Adaptive regulation observed.'
    let clinicalTerm = 'None'
    
    // Logic thresholds
    if (touchFreq > 0.3 || motionAvg > 0.3) {
      signalLevel = 'High'
      summary = 'High frequency of motor activity detected.'
      clinicalTerm = 'Self-soothing / Displacement behaviors'
    } else if (negAvg > 0.2) {
      signalLevel = 'Medium'
      summary = 'Intermittent emotional variability.'
      clinicalTerm = 'Affective incongruence'
    } else {
      signalLevel = 'Stable'
      summary = 'Subject displays baseline composure.'
      clinicalTerm = 'Euthymic presentation'
    }

    // Stress calculation (Fixed NaN issue)
    // We ensure all inputs are numbers
    let stress = 100 * (0.6 * negAvg + 0.3 * motionAvg + 0.1 * touchFreq)
    
    // Protect against weird math results
    if (isNaN(stress)) stress = 0
    
    const relief = Math.min(happyAvg * 8, stress)
    stress = stress - (isNaN(relief) ? 0 : relief)
    
    // Final clamp
    let comfortScore = Math.round(100 - Math.max(0, Math.min(100, stress)))
    if (isNaN(comfortScore)) comfortScore = 100 // Fallback to 100 if all else fails

    const report = {
      score: comfortScore,
      level: signalLevel,
      clinicalObs: clinicalTerm,
      summary: summary,
      details: {
        'Motor Agitation': `${Math.round(motionAvg * 100)}%`,
        'Face/Hand Interaction': touchFreq > 0.05 ? 'Detected' : 'Minimal',
        'Affective Valence': happyAvg > negAvg ? 'Positive' : 'Neutral'
      }
    }

    setClinicalReport(report)
    setShowResult(true)
    if (onSessionComplete) onSessionComplete(report)
  }

  // --- RENDER ---
  return (
    <div className="emotion-demo-overlay">
      <div className="emotion-demo-card">
        <button type="button" className="emotion-demo-close" onClick={() => onClose?.()} aria-label="Close">×</button>

        <div className="emotion-demo-header">
          <span className="emotion-demo-sparkle">🩺</span>
          <h2>Clinical Observation — {childName}</h2>
          <p className="emotion-demo-sub">Real-time kinematic & affective analysis.</p>
        </div>

        {showResult && clinicalReport ? (
          <div className="emotion-result clinical-theme">
            <div className="clinical-badge">CLINICAL REPORT</div>
            
            <div className="clinical-grid">
              <div className="clinical-stat">
                <label>Regulation Index</label>
                <div className="stat-val">{clinicalReport.score}</div>
              </div>
              <div className="clinical-stat">
                <label>Classification</label>
                <div className="stat-val" style={{fontSize: '1.2rem'}}>{clinicalReport.level}</div>
              </div>
            </div>

            <div className="clinical-section">
              <h4>Observed Behaviors:</h4>
              <p className="clinical-term">"{clinicalReport.clinicalObs}"</p>
              <p className="clinical-summary">{clinicalReport.summary}</p>
            </div>

            <div className="clinical-details">
              {clinicalReport.details && Object.entries(clinicalReport.details).map(([k, v]) => (
                <div key={k} className="detail-row">
                  <span>{k}:</span> <strong>{v}</strong>
                </div>
              ))}
            </div>

            <button type="button" className="emotion-done-btn" onClick={() => onClose?.()}>Archive Report</button>
          </div>
        ) : (
          <>
            <div className="emotion-video-wrap">
              <video
                ref={videoRef}
                muted playsInline
                className="emotion-video emotion-video-mirror"
              />
              <canvas 
                ref={canvasRef} 
                className="emotion-canvas emotion-video-mirror" 
              />
              
              {touchAlert && (
                <div className="live-alert-overlay">
                  ⚠️ رصد حركة ملامسة للوجه
                </div>
              )}

              <div className="emotion-emoji-badge">
                {emoji}
              </div>
            </div>

            <div className="emotion-controls">
              {!faceApiReady && !modelError && <p className="emotion-status">Initializing Biometrics...</p>}
              {modelError && (
                <div className="emotion-error-box">
                  <span className="emotion-error-icon">⚠️</span>
                  <p className="emotion-error-text">Models could not load. {modelError}</p>
                  <p className="emotion-error-hint">Check your connection or try again later.</p>
                </div>
              )}
              {cameraError && (
                <div className="emotion-error-box emotion-error-camera">
                  <span className="emotion-error-icon">📷</span>
                  <p className="emotion-error-text">Camera: {cameraError}</p>
                  <p className="emotion-error-hint">Allow camera access in your browser and try again.</p>
                  <button type="button" className="emotion-btn primary" onClick={startCamera}>Try again</button>
                </div>
              )}
              <div className="emotion-buttons">
                {!cameraOn && !cameraError ? (
                   <button className="emotion-btn primary" onClick={startCamera} disabled={!faceApiReady || !!modelError}>
                     {faceApiReady ? '▶ Start Analysis' : 'Loading...'}
                   </button>
                ) : cameraOn ? (
                   <button className="emotion-btn session" onClick={startSession30s} disabled={sessionRunning}>
                     {sessionRunning ? `Analyzing... ${(progress * 100).toFixed(0)}%` : 'Generate Clinical Report'}
                   </button>
                ) : null}
              </div>

              {sessionRunning && (
                <div className="emotion-progress-wrap">
                  <div className="emotion-progress-bar">
                    <div className="emotion-progress-fill" style={{ width: `${progress * 100}%` }} />
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <style>{`
        .emotion-canvas {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }
        .live-alert-overlay {
          position: absolute;
          top: 10%;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(255, 0, 0, 0.85);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-weight: bold;
          font-size: 1.1rem;
          animation: flash 1s infinite;
          z-index: 10;
          white-space: nowrap;
          box-shadow: 0 4px 15px rgba(255,0,0,0.4);
        }
        @keyframes flash {
          0% { opacity: 1; }
          50% { opacity: 0.4; }
          100% { opacity: 1; }
        }
        .clinical-theme {
          text-align: left;
          padding: 10px;
        }
        .clinical-badge {
          background: #333;
          color: #fff;
          font-size: 0.7rem;
          text-transform: uppercase;
          padding: 4px 8px;
          display: inline-block;
          border-radius: 4px;
          margin-bottom: 15px;
        }
        .clinical-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          margin-bottom: 20px;
          border-bottom: 1px solid #eee;
          padding-bottom: 15px;
        }
        .clinical-stat label {
          font-size: 0.8rem;
          color: #666;
          display: block;
        }
        .stat-val {
          font-size: 2rem;
          font-weight: 800;
          color: #2c3e50;
        }
        .clinical-section h4 {
          margin: 0 0 5px 0;
          font-size: 0.9rem;
          color: #888;
        }
        .clinical-term {
          font-size: 1.2rem;
          font-weight: bold;
          color: #d9534f;
          margin: 0 0 5px 0;
        }
        .clinical-summary {
          font-style: italic;
          color: #555;
          margin-bottom: 20px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          margin-bottom: 8px;
          border-bottom: 1px dashed #eee;
          padding-bottom: 4px;
        }
      `}</style>
    </div>
  )
}