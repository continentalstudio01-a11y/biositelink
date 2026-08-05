import React from 'react';
import { BioConfig } from '../types';
import { PublicBioPage } from './PublicBioPage';
import { Wifi, Battery, Signal } from 'lucide-react';

interface PhonePreviewProps {
  config: BioConfig;
  onOpenShareModal?: () => void;
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({ config, onOpenShareModal }) => {
  // Current time formatted for phone status bar
  const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="w-full max-w-[360px] h-[640px] sm:h-[740px] bg-black rounded-[2.5rem] sm:rounded-[3rem] shadow-2xl border-[6px] sm:border-[8px] border-slate-900 overflow-hidden relative flex flex-col mx-auto select-none ring-1 ring-white/10">
      
      {/* Smartphone Notch / Island */}
      <div className="absolute top-0 inset-x-0 h-6 bg-black z-[110] flex items-center justify-between px-6 pt-1">
        <span className="text-[10px] font-semibold text-white tracking-tight">{currentTime}</span>
        
        {/* Camera Notch */}
        <div className="w-20 h-4 bg-slate-950 rounded-full flex items-center justify-center gap-1.5 border border-white/5">
          <div className="w-2 h-2 rounded-full bg-blue-900/60 border border-blue-400/30"></div>
          <div className="w-1.5 h-1.5 rounded-full bg-amber-900/30"></div>
        </div>

        {/* Status Icons */}
        <div className="flex items-center gap-1 text-white">
          <Signal className="w-2.5 h-2.5" />
          <Wifi className="w-2.5 h-2.5" />
          <Battery className="w-3 h-3" />
        </div>
      </div>

      {/* Smartphone Screen Viewport */}
      <div className="flex-1 w-full h-full pt-6 overflow-y-auto no-scrollbar relative bg-[#f7f3f0]">
        <PublicBioPage config={config} onOpenShareModal={onOpenShareModal} />
      </div>

      {/* Home Indicator Bar */}
      <div className="absolute bottom-1 inset-x-0 h-4 z-[110] flex items-center justify-center pointer-events-none">
        <div className="w-28 h-1 bg-black/30 rounded-full"></div>
      </div>
    </div>
  );
};
