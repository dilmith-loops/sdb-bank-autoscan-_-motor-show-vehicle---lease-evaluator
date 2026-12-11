import React from 'react';
import { SampathLogo } from './SampathLogo';
import { UserProfile } from '../types';
import { User, Car, Sparkles, CheckCircle2, LogOut } from 'lucide-react';

interface HeaderProps {
  userProfile: UserProfile | null;
  totalSavedScans: number;
  onOpenProfile: () => void;
  onOpenSavedScans: () => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userProfile,
  totalSavedScans,
  onOpenProfile,
  onOpenSavedScans,
  onLogout,
}) => {
  const isProfileComplete = userProfile && !userProfile.isGuest;

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-[#ebe5de] glow-border-line safe-top">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand logo */}
        <div className="flex items-center gap-3 min-w-0">
          <SampathLogo size="sm" variant="color" />
          <div className="hidden sm:block h-7 w-px bg-neutral-200" />
          <div className="hidden sm:flex flex-col">
            <span className="text-xs font-bold text-[#e2660b] tracking-wider uppercase">AutoScan AI</span>
            <span className="text-[10px] text-neutral-500 font-medium">Motor Show Lease Evaluator</span>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {totalSavedScans > 0 && (
            <button
              onClick={onOpenSavedScans}
              className="relative p-2 rounded-xl text-neutral-600 hover:text-[#e2660b] hover:bg-[#fff1e4] transition-colors"
              title="Saved scans"
              aria-label={`Saved scans (${totalSavedScans})`}
            >
              <Car className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 bg-[#f37c1e] text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                {totalSavedScans}
              </span>
            </button>
          )}

          <button
            onClick={onOpenProfile}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              isProfileComplete
                ? 'bg-[#fff1e4] border-[#fbd9bb] text-[#c2570a] hover:bg-[#ffe7d1]'
                : 'bg-white border-[#ebe5de] text-neutral-700 hover:border-[#fbd9bb]'
            }`}
          >
            {isProfileComplete ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-[#e2660b] shrink-0" />
                <span className="max-w-[64px] sm:max-w-[100px] truncate">
                  {userProfile?.name?.split(' ')[0] || 'Profile'}
                </span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#f37c1e] shrink-0" />
                <span className="hidden sm:inline">Guest Mode</span>
                <span className="sm:hidden">Guest</span>
              </>
            )}
            <User className="w-3.5 h-3.5 opacity-50 ml-0.5 hidden sm:inline shrink-0" />
          </button>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full text-xs font-semibold border border-[#ebe5de] bg-white text-neutral-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-all active:scale-95"
            title="Log out and return to onboarding screen"
            aria-label="Log out"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
