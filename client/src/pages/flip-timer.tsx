import { useEffect, useState } from "react";
import "./flip-timer.css";

export default function FlipTimer() {
  const [minutes, setMinutes] = useState("05");
  const [seconds, setSeconds] = useState("00");
  const [isRunning, setIsRunning] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(300);
  const [inputMinutes, setInputMinutes] = useState("5");
  const [inputSeconds, setInputSeconds] = useState("0");
  const [flipping, setFlipping] = useState({
    minutes: false,
    seconds: false,
  });

  useEffect(() => {
    if (!isRunning || totalSeconds <= 0) return;

    const interval = setInterval(() => {
      setTotalSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playAlertSound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const newMins = String(mins).padStart(2, "0");
    const newSecs = String(secs).padStart(2, "0");

    setMinutes((prev) => {
      if (prev !== newMins) {
        setFlipping((f) => ({ ...f, minutes: true }));
        setTimeout(() => setFlipping((f) => ({ ...f, minutes: false })), 800);
      }
      return newMins;
    });

    setSeconds((prev) => {
      if (prev !== newSecs) {
        setFlipping((f) => ({ ...f, seconds: true }));
        setTimeout(() => setFlipping((f) => ({ ...f, seconds: false })), 800);
      }
      return newSecs;
    });
  }, [totalSeconds]);

  const playAlertSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = "sine";
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  };

  const handleSetTimer = () => {
    const mins = Math.max(0, Math.min(59, parseInt(inputMinutes) || 0));
    const secs = Math.max(0, Math.min(59, parseInt(inputSeconds) || 0));
    setInputMinutes(String(mins));
    setInputSeconds(String(secs));
    setTotalSeconds(mins * 60 + secs);
    setIsRunning(false);
  };

  const handleStart = () => {
    if (totalSeconds > 0) setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTotalSeconds(0);
    setInputMinutes("5");
    setInputSeconds("0");
  };

  return (
    <div className="flip-timer-container">
      <div className="timer-content">
        <div className="timer-display">
          <div className={`flip-card ${flipping.minutes ? "flipping" : ""}`}>
            <div className="flip-card-inner">
              <div className="flip-card-front">{minutes}</div>
              <div className="flip-card-back">{minutes}</div>
            </div>
          </div>

          <div className="flip-separator">:</div>

          <div className={`flip-card ${flipping.seconds ? "flipping" : ""}`}>
            <div className="flip-card-inner">
              <div className="flip-card-front">{seconds}</div>
              <div className="flip-card-back">{seconds}</div>
            </div>
          </div>
        </div>

        <div className="timer-controls">
          {totalSeconds === 0 ? (
            <>
              <input
                type="number"
                min="0"
                max="59"
                value={inputMinutes}
                onChange={(e) => setInputMinutes(e.target.value)}
                placeholder="Minutes"
                className="timer-input"
                inputMode="numeric"
                data-testid="input-timer-minutes"
              />
              <span className="colon">:</span>
              <input
                type="number"
                min="0"
                max="59"
                value={inputSeconds}
                onChange={(e) => setInputSeconds(e.target.value)}
                placeholder="Seconds"
                className="timer-input"
                inputMode="numeric"
                data-testid="input-timer-seconds"
              />
              <button
                onClick={handleSetTimer}
                className="timer-button"
                data-testid="button-set-timer"
              >
                Set
              </button>
            </>
          ) : (
            <>
              <button
                onClick={isRunning ? handlePause : handleStart}
                className="timer-button"
                data-testid="button-start-pause"
              >
                {isRunning ? "Pause" : "Start"}
              </button>
              <button
                onClick={handleReset}
                className="timer-button"
                data-testid="button-reset-timer"
              >
                Reset
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
