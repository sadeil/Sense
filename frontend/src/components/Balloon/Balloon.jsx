import './Balloon.css'

const Balloon = ({ scrollY = 0 }) => {
  // Balloon follows scroll exactly - moves pixel by pixel with scroll
  // scrollY is passed from parent component (LandingPage)
  
  return (
    <div 
      className="balloon-container"
      style={{
        transform: `translate3d(0, ${scrollY}px, 0)`
      }}
    >
      <div className="balloon">
        <div className="balloon-heart">
          <div className="heart-outer"></div>
          <div className="heart-middle"></div>
          <div className="heart-inner">💗</div>
        </div>
        <div className="balloon-string"></div>
      </div>
    </div>
  )
}

export default Balloon
