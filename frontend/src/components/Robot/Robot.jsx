import './Robot.css'

const Robot = () => {
  return (
    <div className="robot-container">
      <div className="robot">
        <div className="robot-head">
          <div className="robot-antenna">
            <div className="antenna-ball"></div>
          </div>
          <div className="robot-ears">
            <div className="robot-ear left"></div>
            <div className="robot-ear right"></div>
          </div>
          <div className="robot-face">
            <div className="robot-eyes">
              <div className="robot-eye left"></div>
              <div className="robot-eye right"></div>
            </div>
            <div className="robot-mouth"></div>
          </div>
        </div>
        <div className="robot-body">
          <div className="robot-chest"></div>
        </div>
        <div className="robot-arms">
          <div className="robot-arm left">
            <div className="robot-hand"></div>
          </div>
          <div className="robot-arm right">
            <div className="robot-hand waving"></div>
          </div>
        </div>
        <div className="robot-legs">
          <div className="robot-leg left"></div>
          <div className="robot-leg right"></div>
        </div>
      </div>
    </div>
  )
}

export default Robot
