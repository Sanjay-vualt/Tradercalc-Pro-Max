import React, { useEffect, useState } from 'react';

interface LaunchAnimationProps {
  onComplete?: () => void;
  duration?: number;
}

const LaunchAnimation: React.FC<LaunchAnimationProps> = ({ 
  onComplete, 
  duration = 3000 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onComplete]);

  useEffect(() => {
    // Add interactive sparkle effects on mouse move
    const handleMouseMove = (e: MouseEvent) => {
      const sparkle = document.createElement('div');
      sparkle.style.position = 'absolute';
      sparkle.style.left = e.clientX + 'px';
      sparkle.style.top = e.clientY + 'px';
      sparkle.style.width = '3px';
      sparkle.style.height = '3px';
      sparkle.style.background = 'white';
      sparkle.style.borderRadius = '50%';
      sparkle.style.pointerEvents = 'none';
      sparkle.style.opacity = '0.7';
      sparkle.style.animation = 'sparkleFloat 1s ease-out forwards';
      sparkle.style.zIndex = '1000';
      
      document.body.appendChild(sparkle);
      
      setTimeout(() => {
        sparkle.remove();
      }, 1000);
    };

    document.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      <style>
        {`
          .launch-container {
            text-align: center;
            position: relative;
            z-index: 9999;
          }

          .app-icon {
            width: 120px;
            height: 120px;
            border-radius: 26px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            margin: 0 auto 30px;
            position: relative;
            overflow: hidden;
            animation: iconBounce 2s ease-in-out infinite;
          }

          .app-icon img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: 26px;
          }

          .app-icon::before {
            content: '';
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: linear-gradient(45deg, 
                transparent 40%, 
                rgba(255, 255, 255, 0.3) 50%, 
                transparent 60%);
            animation: shine 2.5s ease-in-out infinite;
            border-radius: 26px;
          }

          .loading-dots {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-bottom: 20px;
          }

          .dot {
            width: 8px;
            height: 8px;
            background: white;
            border-radius: 50%;
            animation: dotPulse 1.5s ease-in-out infinite;
          }

          .dot:nth-child(1) { animation-delay: 0s; }
          .dot:nth-child(2) { animation-delay: 0.2s; }
          .dot:nth-child(3) { animation-delay: 0.4s; }

          .progress-bar {
            width: 200px;
            height: 4px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 2px;
            margin: 0 auto 20px;
            overflow: hidden;
          }

          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #5992FF 0%, #9352FF 100%);
            border-radius: 2px;
            width: 0%;
            animation: progressFill 3s ease-in-out infinite;
          }

          .app-name {
            color: white;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 8px;
            opacity: 0;
            animation: fadeInUp 1s ease-out 0.5s forwards;
          }

          .loading-text {
            color: rgba(255, 255, 255, 0.8);
            font-size: 14px;
            font-weight: 400;
            opacity: 0;
            animation: fadeInUp 1s ease-out 1s forwards;
          }

          .orbiting-circles {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 160px;
            height: 160px;
            pointer-events: none;
          }

          .orbit {
            position: absolute;
            border: 2px solid rgba(255, 255, 255, 0.2);
            border-radius: 50%;
            animation: rotate 4s linear infinite;
          }

          .orbit1 {
            width: 160px;
            height: 160px;
            top: 0;
            left: 0;
          }

          .orbit2 {
            width: 120px;
            height: 120px;
            top: 20px;
            left: 20px;
            animation-direction: reverse;
            animation-duration: 3s;
          }

          .orbit-dot {
            position: absolute;
            width: 6px;
            height: 6px;
            background: white;
            border-radius: 50%;
            top: -3px;
            left: 50%;
            transform: translateX(-50%);
          }

          .sparkles {
            position: absolute;
            width: 200px;
            height: 200px;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            pointer-events: none;
          }

          .sparkle {
            position: absolute;
            width: 4px;
            height: 4px;
            background: white;
            border-radius: 50%;
            animation: sparkleFloat 2s ease-in-out infinite;
          }

          .sparkle:nth-child(1) {
            top: 20%;
            left: 10%;
            animation-delay: 0s;
          }

          .sparkle:nth-child(2) {
            top: 30%;
            right: 15%;
            animation-delay: 0.5s;
          }

          .sparkle:nth-child(3) {
            bottom: 25%;
            left: 20%;
            animation-delay: 1s;
          }

          .sparkle:nth-child(4) {
            bottom: 20%;
            right: 10%;
            animation-delay: 1.5s;
          }

          @keyframes iconBounce {
            0%, 100% {
              transform: translateY(0px) scale(1);
            }
            50% {
              transform: translateY(-5px) scale(1.02);
            }
          }

          @keyframes shine {
            0% {
              transform: translateX(-100%) translateY(-100%) rotate(45deg);
            }
            50% {
              transform: translateX(100%) translateY(100%) rotate(45deg);
            }
            100% {
              transform: translateX(200%) translateY(200%) rotate(45deg);
            }
          }

          @keyframes dotPulse {
            0%, 100% {
              opacity: 0.3;
              transform: scale(1);
            }
            50% {
              opacity: 1;
              transform: scale(1.3);
            }
          }

          @keyframes progressFill {
            0% {
              width: 0%;
            }
            70% {
              width: 90%;
            }
            100% {
              width: 100%;
            }
          }

          @keyframes fadeInUp {
            0% {
              opacity: 0;
              transform: translateY(20px);
            }
            100% {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes rotate {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
            }
          }

          @keyframes sparkleFloat {
            0%, 100% {
              opacity: 0;
              transform: translateY(0px) scale(1);
            }
            50% {
              opacity: 1;
              transform: translateY(-10px) scale(1.2);
            }
          }

          .launch-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #161B29;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9998;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
        `}
      </style>
      
      <div className="launch-overlay">
        <div className="launch-container">
          <div className="orbiting-circles">
            <div className="orbit orbit1">
              <div className="orbit-dot"></div>
            </div>
            <div className="orbit orbit2">
              <div className="orbit-dot"></div>
            </div>
          </div>
          
          <div className="sparkles">
            <div className="sparkle"></div>
            <div className="sparkle"></div>
            <div className="sparkle"></div>
            <div className="sparkle"></div>
          </div>
          
          <div className="app-icon">
            <img 
              src="/logo.svg" 
              alt="TraderCalc App" 
            />
          </div>
          
          <div className="loading-dots">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
          
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
          
          <h2 className="app-name">TraderCalc</h2>
          <p className="loading-text">Loading...</p>
        </div>
      </div>
    </>
  );
};

export default LaunchAnimation;
