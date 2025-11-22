import { useEffect, useState } from "react";
import "./flip-clock.css";

export default function FlipClock() {
  const [time, setTime] = useState({
    hours: "00",
    minutes: "00",
    seconds: "00",
  });
  const [flipping, setFlipping] = useState({
    hours: false,
    minutes: false,
    seconds: false,
  });

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const seconds = String(now.getSeconds()).padStart(2, "0");

      setTime((prevTime) => {
        const newFlipping = { ...flipping };

        if (prevTime.hours !== hours) {
          newFlipping.hours = true;
          setTimeout(() => {
            setFlipping((prev) => ({ ...prev, hours: false }));
          }, 600);
        }

        if (prevTime.minutes !== minutes) {
          newFlipping.minutes = true;
          setTimeout(() => {
            setFlipping((prev) => ({ ...prev, minutes: false }));
          }, 600);
        }

        if (prevTime.seconds !== seconds) {
          newFlipping.seconds = true;
          setTimeout(() => {
            setFlipping((prev) => ({ ...prev, seconds: false }));
          }, 600);
        }

        setFlipping(newFlipping);
        return { hours, minutes, seconds };
      });
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flip-clock-container">
      <div className={`flip-card ${flipping.hours ? "flipping" : ""}`}>
        <div className="flip-card-inner">
          <div className="flip-card-front">{time.hours}</div>
          <div className="flip-card-back">{time.hours}</div>
        </div>
      </div>

      <div className="flip-separator">:</div>

      <div className={`flip-card ${flipping.minutes ? "flipping" : ""}`}>
        <div className="flip-card-inner">
          <div className="flip-card-front">{time.minutes}</div>
          <div className="flip-card-back">{time.minutes}</div>
        </div>
      </div>

      <div className="flip-separator">:</div>

      <div className={`flip-card ${flipping.seconds ? "flipping" : ""}`}>
        <div className="flip-card-inner">
          <div className="flip-card-front">{time.seconds}</div>
          <div className="flip-card-back">{time.seconds}</div>
        </div>
      </div>
    </div>
  );
}
