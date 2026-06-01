import React from 'react';
import useCountdown from '../../hooks/useCountdown';

const CountdownTimer = ({ endsAt, className = '', showLabel = false }) => {
  const { days, hours, minutes, seconds, expired, urgent } = useCountdown(endsAt);

  if (expired) {
    return <span className={`${className} text-red-400 font-semibold`}>Ended</span>;
  }

  const urgentClass = urgent ? 'text-red-400' : '';

  if (days > 0) {
    return (
      <span className={`${className} ${urgentClass}`}>
        {days}d {hours}h {minutes}m
        {showLabel && <span className="opacity-60 ml-1 font-normal">remaining</span>}
      </span>
    );
  }
  if (hours > 0) {
    return (
      <span className={`${className} ${urgentClass}`}>
        {hours}h {String(minutes).padStart(2, '0')}m {String(seconds).padStart(2, '0')}s
        {showLabel && <span className="opacity-60 ml-1 font-normal">remaining</span>}
      </span>
    );
  }
  return (
    <span className={`${className} text-red-400`}>
      {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      {showLabel && <span className="opacity-60 ml-1 font-normal">remaining</span>}
    </span>
  );
};

export default CountdownTimer;
