/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { UserProfile, VehicleScanRecord, VehicleInfo } from './types';
import { SALARY_RANGES, SAMPATH_MOTOR_SHOW_CONFIG } from './data/salaryRanges';
import { calculateSampathLease } from './utils/leasingCalculator';
import { withBasePath } from './utils/basePath';
import { Header } from './components/Header';
import { ScannerView } from './components/ScannerView';
import { ProfileModal } from './components/ProfileModal';
import { VehicleResultModal } from './components/VehicleResultModal';
import { PreApprovalPassModal } from './components/PreApprovalPassModal';
import { SavedScansModal } from './components/SavedScansModal';
import { PavilionModal } from './components/PavilionModal';
import { OnboardingScreen } from './components/OnboardingScreen';
import {
  Camera,
  Coins,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Phone,
  Bookmark,
  ChevronRight,
  TrendingUp,
  FileCheck,
  User,
  Sparkles,
} from 'lucide-react';

const STORAGE_KEYS = {
  PROFILE: 'sdb_autoscan_user_profile',
  SAVED_SCANS: 'sdb_autoscan_saved_records',
};

export default function App() {
  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Error reading stored profile:', e);
    }
    return {
      name: '',
      email: '',
      phone: '',
      city: 'Colombo',
      salaryRange: SALARY_RANGES[1],
      familySize: 3,
      preferences: {
        fuelEfficiencyPriority: 'HIGH',
        preferredFuelType: 'HYBRID',
        safetyRatingPriority: '5_STAR',
        targetMonthlyInstallment: 80000,
      },
      isGuest: true,
    };
  });

  // Saved vehicles
  const [savedScans, setSavedScans] = useState<VehicleScanRecord[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SAVED_SCANS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.warn('Error reading saved scans:', e);
    }
    return [];
  });

  // Active / Working states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentScan, setCurrentScan] = useState<VehicleScanRecord | null>(null);

  const scannerSectionRef = React.useRef<HTMLDivElement>(null);
  const scrollToScanner = () => {
    scannerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Modals state
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isPreApprovalModalOpen, setIsPreApprovalModalOpen] = useState(false);
  const [isSavedScansModalOpen, setIsSavedScansModalOpen] = useState(false);
  const [isPavilionModalOpen, setIsPavilionModalOpen] = useState(false);
  // Onboarding screen: default to false on SSR to prevent always rendering on page load,
  // then check localStorage after client mounts.
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem('sdb_onboarding_seen')) {
        setShowOnboarding(true);
      }
    } catch {}
  }, []);

  const handleOnboardingFinish = (registeredName?: string) => {
    if (registeredName && registeredName.trim()) {
      const trimmed = registeredName.trim();
      const updated: UserProfile = {
        ...userProfile,
        name: trimmed,
        isGuest: false,
        registeredAt: new Date().toISOString(),
      };
      setUserProfile(updated);
      try {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      showToast(`Welcome, ${trimmed}! Registration complete.`);
    }
    try {
      localStorage.setItem('sdb_onboarding_seen', '1');
    } catch {}
    setShowOnboarding(false);
  };

  const handleLogout = () => {
    const defaultProfile: UserProfile = {
      name: '',
      email: '',
      phone: '',
      city: 'Colombo',
      salaryRange: SALARY_RANGES[1],
      familySize: 3,
      preferences: {
        fuelEfficiencyPriority: 'HIGH',
        preferredFuelType: 'HYBRID',
        safetyRatingPriority: '5_STAR',
        targetMonthlyInstallment: 80000,
      },
      isGuest: true,
    };
    setUserProfile(defaultProfile);

    try {
      localStorage.removeItem(STORAGE_KEYS.PROFILE);
      localStorage.removeItem('sdb_onboarding_seen');
    } catch (e) {
      console.warn('Error clearing stored data on logout:', e);
    }

    setIsProfileModalOpen(false);
    setIsResultModalOpen(false);
    setIsPreApprovalModalOpen(false);
    setIsSavedScansModalOpen(false);
    setIsPavilionModalOpen(false);

    setShowOnboarding(true);
    showToast('You have logged out. Returning to onboarding screen.');
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4500);
  };

  // Save profile to localStorage
  const handleSaveProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.error(e);
    }
  };

  const isGuest = userProfile.isGuest;

  // Scan execution
  const handleScanImage = async (
    base64Data: string,
    mimeType = 'image/jpeg'
  ) => {
    setIsAnalyzing(true);

    try {
      // Call backend AI vehicle scan API
      const response = await fetch(withBasePath('/api/scan-vehicle'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType,
        }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.details || errJson?.error || `Server returned ${response.status}`);
      }

      const data = await response.json();
      const vehicleData: VehicleInfo = data.vehicle;

      if (
        vehicleData.estimatedMarketValueLKR?.avg === 0 ||
        vehicleData.make?.toLowerCase().includes('unidentified') ||
        vehicleData.bodyType?.toLowerCase().includes('non-vehicle')
      ) {
        showToast(
          'Vehicle could not be detected clearly in this photo. Please aim at the car exterior and try again.'
        );
        return;
      }

      // Calculate initial lease
      const initialLease = calculateSampathLease({
        vehiclePrice: vehicleData.estimatedMarketValueLKR.avg,
        downPaymentPercent: 30,
        tenureYears: 5,
        interestRate: SAMPATH_MOTOR_SHOW_CONFIG.promoInterestRate,
        userProfile,
      });

      const newScanRecord: VehicleScanRecord = {
        id: `scan-${Date.now()}`,
        timestamp: new Date().toISOString(),
        imageUrl: base64Data,
        vehicle: vehicleData,
        lease: initialLease,
      };

      setCurrentScan(newScanRecord);
      setIsResultModalOpen(true);
    } catch (err: any) {
      console.error('Scan error:', err);
      showToast(err?.message || 'Vehicle scan failed. Please check your photo or try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Toggle saving a scan
  const handleToggleSave = (scan: VehicleScanRecord) => {
    const exists = savedScans.some((s) => s.id === scan.id);
    let updated: VehicleScanRecord[];

    if (exists) {
      updated = savedScans.filter((s) => s.id !== scan.id);
    } else {
      updated = [scan, ...savedScans];
    }

    setSavedScans(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_SCANS, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRemoveScan = (id: string) => {
    const updated = savedScans.filter((s) => s.id !== id);
    setSavedScans(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_SCANS, JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleClearAllScans = () => {
    setSavedScans([]);
    try {
      localStorage.removeItem(STORAGE_KEYS.SAVED_SCANS);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="app-min-h app-shell-bg text-neutral-900 flex flex-col font-sans relative">
      <div className="app-shell-grid" />

      {/* Onboarding Screen — shown once per browser; AnimatePresence here
           ensures the exit animation completes before unmounting */}
      <AnimatePresence>
        {showOnboarding && (
          <OnboardingScreen key="onboarding" onFinish={handleOnboardingFinish} />
        )}
      </AnimatePresence>

      {/* Top Header */}
      <Header
        userProfile={userProfile}
        totalSavedScans={savedScans.length}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenSavedScans={() => setIsSavedScansModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Container */}
      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 pt-5 pb-28 space-y-6">
        {/* Scanner Viewport Section - Primary Hero */}
        <section ref={scannerSectionRef} className="space-y-3 scroll-mt-20">
          <ScannerView
            onScanImage={handleScanImage}
            isAnalyzing={isAnalyzing}
            isGuest={isGuest}
            onOpenProfile={() => setIsProfileModalOpen(true)}
          />
        </section>

        {/* Motor Show headline banner — bright brand gradient */}
        <section className="relative overflow-hidden rounded-3xl p-5 sm:p-7 text-white bg-gradient-to-br from-[#f58a2e] via-[#f37c1e] to-[#d4610c] shadow-[0_20px_50px_-20px_rgba(243,124,30,0.6)]">
          <div className="absolute inset-0 opacity-[0.18] bg-[linear-gradient(rgba(255,255,255,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.5)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_70%_90%_at_100%_0%,black,transparent_70%)]" />
          <img
            src={withBasePath('/sampath-emblem.png')}
            alt=""
            aria-hidden="true"
            className="absolute -right-12 -bottom-10 w-52 sm:w-64 opacity-[0.16] brightness-0 invert pointer-events-none select-none"
          />
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 border border-white/30 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3 h-3" /> Motor Show Edition
            </span>
            <h1 className="text-[26px] sm:text-3xl font-extrabold font-heading tracking-tight leading-[1.1]">
              Your Dream Car.
              <br />
              Just a Snap Away.
            </h1>
            <p className="text-[13px] sm:text-sm text-white/90 leading-relaxed max-w-sm">
              Sampath Bank&apos;s AI-powered way to discover, value and finance the cars you love.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white text-[#d4610c] text-[11px] font-bold shadow-sm">
                <TrendingUp className="w-3.5 h-3.5" /> {SAMPATH_MOTOR_SHOW_CONFIG.promoInterestRate}% p.a. promo rate
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 text-[11px] font-semibold">
                <MapPin className="w-3.5 h-3.5" /> Booth A-04
              </span>
            </div>
          </div>
        </section>

        {/* Guest Mode Reminder Banner */}
        {isGuest && (
          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="w-full text-left glass p-4 rounded-2xl flex items-center justify-between gap-3 transition-all hover:border-[#fbd9bb] active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#fff1e4] text-[#e2660b] flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-neutral-900">You&apos;re browsing as a guest</div>
                <div className="text-xs text-neutral-500 leading-snug">
                  Add your profile to unlock personalised lease pre-approvals.
                </div>
              </div>
            </div>
            <span className="flex items-center gap-0.5 text-xs font-bold text-[#e2660b] shrink-0">
              Add <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        )}

        {/* How it works */}
        <section className="glass rounded-3xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-neutral-900">How it works</h3>
            <span className="text-[11px] font-medium text-neutral-400">3 quick steps</span>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: Camera, title: 'Snap a car', body: 'Point your camera at any vehicle on the show floor — no sign-up needed.' },
              { icon: TrendingUp, title: 'Get the value', body: 'AI checks condition and Sri Lankan market price from Ikman & Riyasewana.' },
              { icon: FileCheck, title: 'Fast-track your lease', body: `Get a Pre-Approval Pass and claim ${SAMPATH_MOTOR_SHOW_CONFIG.promoInterestRate}% p.a. at Booth A-04.` },
            ].map((step, i) => (
              <li key={step.title} className="flex items-start gap-3 p-3 rounded-2xl glass-tile">
                <div className="relative w-10 h-10 rounded-xl bg-white border border-[#fbd9bb] text-[#e2660b] flex items-center justify-center shrink-0 shadow-sm">
                  <step.icon className="w-5 h-5" />
                  <span className="absolute -top-1.5 -left-1.5 w-4.5 h-4.5 min-w-[18px] min-h-[18px] rounded-full bg-[#f37c1e] text-white text-[10px] font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-[13px] font-bold text-neutral-900">{step.title}</h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Saved Scans Preview if any */}
        {savedScans.length > 0 && (
          <section className="glass rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#fff1e4] text-[#e2660b] flex items-center justify-center shrink-0">
                <Bookmark className="w-5 h-5 fill-current" />
              </div>
              <div>
                <div className="text-sm font-bold text-neutral-900">
                  {savedScans.length} saved vehicle{savedScans.length > 1 ? 's' : ''}
                </div>
                <div className="text-xs text-neutral-500">
                  Compare specs and monthly rentals side-by-side
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsSavedScansModalOpen(true)}
              className="btn-primary flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 active:scale-95 transition-transform"
            >
              <span>Compare</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </section>
        )}
      </main>

      {/* Fixed bottom app navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/90 backdrop-blur-xl border-t border-[#ebe5de] shadow-[0_-8px_30px_-18px_rgba(28,25,23,0.25)] safe-bottom">
        <div className="max-w-md mx-auto grid grid-cols-4 items-center px-2 py-1.5">
          {[
            { label: 'Scan', icon: Camera, onClick: scrollToScanner, active: true },
            { label: 'Saved', icon: Bookmark, onClick: () => setIsSavedScansModalOpen(true), badge: savedScans.length },
            { label: 'Booth A-04', icon: MapPin, onClick: () => setIsPavilionModalOpen(true) },
            { label: userProfile.isGuest ? 'Guest' : 'Profile', icon: User, onClick: () => setIsProfileModalOpen(true) },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`relative flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-[11px] font-semibold transition-colors active:scale-95 ${
                item.active ? 'text-[#e2660b]' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <div className={`relative p-2 rounded-xl ${item.active ? 'bg-[#fff1e4]' : ''}`}>
                <item.icon className="w-5 h-5" />
                {Boolean(item.badge) && (
                  <span className="absolute top-0.5 right-0.5 bg-[#f37c1e] text-white text-[9px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                    {item.badge}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Modals */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentProfile={userProfile}
        onSaveProfile={handleSaveProfile}
        onLogout={handleLogout}
      />

      <VehicleResultModal
        scan={currentScan}
        isOpen={isResultModalOpen}
        onClose={() => setIsResultModalOpen(false)}
        userProfile={userProfile}
        onOpenProfile={() => {
          setIsResultModalOpen(false);
          setIsProfileModalOpen(true);
        }}
        onOpenPreApproval={(scan) => {
          setCurrentScan(scan);
          setIsResultModalOpen(false);
          setIsPreApprovalModalOpen(true);
        }}
        onSaveScan={handleToggleSave}
        isSaved={Boolean(currentScan && savedScans.some((s) => s.id === currentScan.id))}
      />

      <PreApprovalPassModal
        scan={currentScan}
        userProfile={userProfile}
        isOpen={isPreApprovalModalOpen}
        onClose={() => setIsPreApprovalModalOpen(false)}
        onOpenProfile={() => {
          setIsPreApprovalModalOpen(false);
          setIsProfileModalOpen(true);
        }}
      />

      <SavedScansModal
        isOpen={isSavedScansModalOpen}
        onClose={() => setIsSavedScansModalOpen(false)}
        savedScans={savedScans}
        onRemoveScan={handleRemoveScan}
        onSelectScan={(scan) => {
          setCurrentScan(scan);
          setIsResultModalOpen(true);
        }}
        onClearAll={handleClearAllScans}
      />

      <PavilionModal
        isOpen={isPavilionModalOpen}
        onClose={() => setIsPavilionModalOpen(false)}
      />

      {/* Floating Notification Toast */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] bg-neutral-900/95 text-white p-3.5 rounded-2xl shadow-2xl border border-neutral-700/80 backdrop-blur-md flex items-center justify-between gap-3 text-xs animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <p className="leading-snug">{toastMessage}</p>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-neutral-400 hover:text-white font-bold p-1 shrink-0"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
