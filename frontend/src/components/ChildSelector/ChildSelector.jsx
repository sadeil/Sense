import './ChildSelector.css'

const ChildSelector = ({ children, selectedChild, onSelectChild, onAddChild }) => {
  const getAvatarEmoji = (gender) => {
    if (gender === 'male') return '👶'
    if (gender === 'female') return '👧'
    return '🧸'
  }

  return (
    <div className="child-selector">
      <div className="child-cards">
        {children.map((child) => (
          <div
            key={child.id}
            className={`child-card ${String(selectedChild?.id) === String(child.id) ? 'active' : ''}`}
            onClick={() => onSelectChild(child)}
          >
            <div className="child-avatar">
              {child.avatar || getAvatarEmoji(child.gender)}
            </div>
            <div className="child-info">
              <div className="child-name">{child.name}</div>
              <div className="child-age">{child.age} years</div>
            </div>
          </div>
        ))}
        
        <div 
          className="child-card add-child-card" 
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            if (onAddChild) {
              onAddChild()
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="add-icon">➕</div>
          <div className="add-text">Add Child</div>
        </div>
      </div>
    </div>
  )
}

export default ChildSelector
