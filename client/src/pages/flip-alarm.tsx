import { useEffect, useState } from "react";
import "./flip-alarm.css";

export default function FlipAlarm() {
  const [hours, setHours] = useState("06");
  const [minutes, setMinutes] = useState("00");
  const [currentHours, setCurrentHours] = useState("00");
  const [currentMinutes, setCurrentMinutes] = useState("00");
  const [isAlarmSet, setIsAlarmSet] = useState(false);
  const [inputHours, setInputHours] = useState("6");
  const [inputMinutes, setInputMinutes] = useState("0");
  const [alarmRinging, setAlarmRinging] = useState(false);
  const [flipping, setFlipping] = useState({
    hours: false,
    minutes: false,
    currentHours: false,
    currentMinutes: false,
  });

  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");

      setCurrentHours((prev) => {
        if (prev !== h) {
          setFlipping((f) => ({ ...f, currentHours: true }));
          setTimeout(() => setFlipping((f) => ({ ...f, currentHours: false })), 800);
        }
        return h;
      });

      setCurrentMinutes((prev) => {
        if (prev !== m) {
          setFlipping((f) => ({ ...f, currentMinutes: true }));
          setTimeout(() => setFlipping((f) => ({ ...f, currentMinutes: false })), 800);
        }
        return m;
      });
    };

    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isAlarmSet || alarmRinging) return;

    const checkAlarm = () => {
      const now = new Date();
      const h = String(now.getHours()).padStart(2, "0");
      const m = String(now.getMinutes()).padStart(2, "0");

      if (h === hours && m === minutes) {
        setAlarmRinging(true);
        playAlarmSound();
      }
    };

    const interval = setInterval(checkAlarm, 1000);
    return () => clearInterval(interval);
  }, [isAlarmSet, hours, minutes, alarmRinging]);

  const playAlarmSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (frequency: number, duration: number, delay: number = 0) => {
        setTimeout(() => {
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.value = frequency;
          oscillator.type = "sine";
          
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + duration);
        }, delay);
      };

      // Play alarm pattern: two tones
      playTone(800, 0.3, 0);
      playTone(1000, 0.3, 400);
      playTone(800, 0.3, 800);
    } catch (error) {
      console.log("Alarm sound failed:", error);
    }
  };

  const handleSetAlarm = () => {
    const h = Math.max(0, Math.min(23, parseInt(inputHours) || 0));
    const m = Math.max(0, Math.min(59, parseInt(inputMinutes) || 0));
    setInputHours(String(h));
    setInputMinutes(String(m));
    setHours(String(h).padStart(2, "0"));
    setMinutes(String(m).padStart(2, "0"));
    setIsAlarmSet(true);
    setAlarmRinging(false);
  };

  const handleStopAlarm = () => {
    setAlarmRinging(false);
  };

  const handleCancelAlarm = () => {
    setIsAlarmSet(false);
    setAlarmRinging(false);
    setInputHours("6");
    setInputMinutes("0");
  };

  return (
    <div className={`flip-alarm-container ${alarmRinging ? "alarm-ringing" : ""}`}>
      <div className="alarm-content">
        <div className="time-section">
          <p className="time-label">Current Time</p>
          <div className="time-display">
            <div className={`flip-card ${flipping.currentHours ? "flipping" : ""}`}>
              <div className="flip-card-inner">
                <div className="flip-card-front">{currentHours}</div>
                <div className="flip-card-back">{currentHours}</div>
              </div>
            </div>

            <div className="flip-separator">:</div>

            <div className={`flip-card ${flipping.currentMinutes ? "flipping" : ""}`}>
              <div className="flip-card-inner">
                <div className="flip-card-front">{currentMinutes}</div>
                <div className="flip-card-back">{currentMinutes}</div>
              </div>
            </div>
          </div>
        </div>

        {!alarmRinging && (
          <div className="time-section">
            <p className="time-label">Alarm Time</p>
            <div className="time-display">
              <div className={`flip-card ${flipping.hours ? "flipping" : ""}`}>
                <div className="flip-card-inner">
                  <div className="flip-card-front">{hours}</div>
                  <div className="flip-card-back">{hours}</div>
                </div>
              </div>

              <div className="flip-separator">:</div>

              <div className={`flip-card ${flipping.minutes ? "flipping" : ""}`}>
                <div className="flip-card-inner">
                  <div className="flip-card-front">{minutes}</div>
                  <div className="flip-card-back">{minutes}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {alarmRinging && <div className="alarm-text">ALARM!</div>}

        <div className="alarm-controls">
          {!isAlarmSet ? (
            <>
              <input
                type="number"
                min="0"
                max="23"
                value={inputHours}
                onChange={(e) => setInputHours(e.target.value)}
                placeholder="Hours"
                className="alarm-input"
                inputMode="numeric"
                data-testid="input-alarm-hours"
              />
              <span className="colon">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={inputMinutes}
                onChange={(e) => setInputMinutes(e.target.value)}
                placeholder="Minutes"
                className="alarm-input"
                inputMode="numeric"
                data-testid="input-alarm-minutes"
              />
              <button
                onClick={handleSetAlarm}
                className="alarm-button"
                data-testid="button-set-alarm"
              >
                Set Alarm
              </button>
            </>
          ) : alarmRinging ? (
            <button
              onClick={handleStopAlarm}
              className="alarm-button alarm-stop"
              data-testid="button-stop-alarm"
            >
              Stop Alarm
            </button>
          ) : (
            <button
              onClick={handleCancelAlarm}
              className="alarm-button"
              data-testid="button-cancel-alarm"
            >
              Cancel Alarm
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
