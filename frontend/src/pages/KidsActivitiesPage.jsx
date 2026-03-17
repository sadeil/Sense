import { useParams, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import './KidsActivitiesPage.css'

/**
 * Dream-Weaver / kidssss activities — only reachable from Child Mode.
 * Shows the kidssss app in an iframe with a back button to child mode.
 */
const KidsActivitiesPage = () => {
  const { childId } = useParams()
  const navigate = useNavigate()
  const [allowed, setAllowed] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/sign-in')
      return
    }
    fetch(`/api/children/${childId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (r.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/sign-in')
          return null
        }
        return r.ok ? r.json() : null
      })
      .then((child) => {
        setAllowed(!!child)
        if (childId) localStorage.setItem('sense_child_id', String(childId))
      })
      .catch(() => setAllowed(false))
    return () => { try { localStorage.removeItem('sense_child_id') } catch (_) {} }
  }, [childId, navigate])

  const handleBack = () => {
    navigate(`/child-mode/${childId}`)
  }

  if (allowed === null) {
    return (
      <div className="kids-activities-page">
        <div className="kids-activities-blocked">
          <p>Loading…</p>
        </div>
      </div>
    )
  }

  if (allowed === false) {
    return (
      <div className="kids-activities-page">
        <div className="kids-activities-blocked">
          <p>Please open this from Child Mode.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="kids-activities-page">
      <div className="kids-activities-bar">
        <button
          type="button"
          className="kids-activities-back"
          onClick={handleBack}
          aria-label="Back to Child Mode"
        >
          ← Back to Child Mode
        </button>
      </div>
      <iframe
        title="Dream-Weaver Activities"
        src="/kidssss/index.html"
        className="kids-activities-iframe"
      />
    </div>
  )
}

export default KidsActivitiesPage
