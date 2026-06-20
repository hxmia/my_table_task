import { useState, useEffect } from 'react';

interface StatusBarProps {
  blockName: string;
}

export const StatusBar = ({ blockName }: StatusBarProps) => {
  const [time, setTime] = useState(() => new Date().toLocaleTimeString('en-US'));

  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('en-US')), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="status-bar">
      <span className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Connected — Online
      </span>
      <span className="text-white/60">|</span>
      <span>my_plc_1 [CPU 1214C]</span>
      <span className="text-white/60">|</span>
      <span>Program blocks / {blockName}</span>
      <span className="text-white/60">|</span>
      <span>PLC tags</span>
      <div className="ml-auto flex items-center gap-3">
        <span className="text-white/80 text-[10px]">{time}</span>
        <span className="text-white/60">LAD — Ladder Diagram</span>
        <span className="w-2 h-2 rounded-full bg-[#92D050]" title="PLC Running" />
      </div>
    </div>
  );
};
