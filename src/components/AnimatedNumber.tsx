import React from 'react';
import { useNumberAnimation, formatAnimatedNumber } from '../hooks/useNumberAnimation';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  duration?: number;
}

const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 2,
  prefix = '',
  suffix = '',
  className = '',
  duration = 1000
}) => {
  const { displayValue, isAnimating } = useNumberAnimation(value, duration);

  return (
    <span className={`${className} ${isAnimating ? 'animate-pulse' : ''}`}>
      {prefix}{formatAnimatedNumber(displayValue, decimals)}{suffix}
    </span>
  );
};

export default AnimatedNumber;