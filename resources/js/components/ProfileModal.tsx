import React, { useState } from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { UserProfile, SalaryRange } from '../types';
import { SALARY_RANGES, SAMPATH_MOTOR_SHOW_CONFIG } from '../data/salaryRanges';
import { formatLKR } from '../utils/leasingCalculator';
import { SampathLogo } from './SampathLogo';
import {
  X,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Fuel,
  Users,
  Coins,
  ArrowRight,
  Check,
  Info,
  Car,
  LogOut,
} from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: UserProfile | null;
  onSaveProfile: (profile: UserProfile) => void;
  onLogout?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onSaveProfile,
  onLogout,
}) => {
  const dragControls = useDragControls();

  const [step, setStep] = useState<'basic' | 'financial'>(
    currentProfile && currentProfile.name ? 'financial' : 'basic'
  );

  const [name, setName] = useState(currentProfile?.name || '');
  const [email, setEmail] = useState(currentProfile?.email || '');
  const [phone, setPhone] = useState(currentProfile?.phone || '');
  const [city, setCity] = useState(currentProfile?.city || 'Colombo');

  const [selectedSalaryRange, setSelectedSalaryRange] = useState<SalaryRange>(
    currentProfile?.salaryRange || SALARY_RANGES[1]
  );
  const [familySize, setFamilySize] = useState<number>(
    currentProfile?.familySize || 3
  );
  const [fuelPriority, setFuelPriority] = useState<'HIGH' | 'MEDIUM' | 'ANY'>(
    currentProfile?.preferences?.fuelEfficiencyPriority || 'HIGH'
  );
  const [preferredFuelType, setPreferredFuelType] = useState<
    'ANY' | 'HYBRID' | 'PETROL' | 'DIESEL' | 'EV'
  >(currentProfile?.preferences?.preferredFuelType || 'HYBRID');
  const [safetyPriority, setSafetyPriority] = useState<
    '5_STAR' | '4_STAR_PLUS' | 'STANDARD'
  >(currentProfile?.preferences?.safetyRatingPriority || '5_STAR');
  const [targetInstallment, setTargetInstallment] = useState<number>(
    currentProfile?.preferences?.targetMonthlyInstallment || 80000
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const profile: UserProfile = {
      name: name.trim() || 'Motor Show Guest',
      email: email.trim(),
      phone: phone.trim(),
      city,
      salaryRange: selectedSalaryRange,
      familySize,
      preferences: {
        fuelEfficiencyPriority: fuelPriority,
        preferredFuelType,
        safetyRatingPriority: safetyPriority,
        targetMonthlyInstallment: targetInstallment,
      },
      isGuest: false,
      registeredAt: new Date().toISOString(),
    };

    onSaveProfile(profile);
    onClose();
  };

  // CBSL Recommended monthly budget (40% max DBR)
  const maxRecommended = Math.round(selectedSalaryRange.typicalNetIncomeLKR * 0.40);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-neutral-900/35 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            drag="y"
            dragControls={dragControls}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
            className="relative w-full max-w-lg glass-strong glow-brand rounded-t-3xl overflow-hidden max-h-[90vh] flex flex-col safe-bottom"
          >
            {/* Drag handle: dedicated grab area for swipe-to-dismiss, doesn't cover the header's buttons */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex justify-center pt-2.5 pb-1.5 shrink-0 cursor-grab active:cursor-grabbing touch-none"
            >
              <div className="w-10 h-1.5 rounded-full bg-neutral-300" />
            </div>

            {/* Header */}
            <div className="relative px-5 pb-5 pt-1 text-neutral-900 shrink-0 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-[#fff1e4] to-transparent pointer-events-none" />
              <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-[#fff1e4] blur-3xl pointer-events-none" />

              <div className="relative flex items-start justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-neutral-900 text-[10px] font-extrabold uppercase tracking-wide">
                  Motor Show 2025/2026 Special
                </span>

                <div className="flex items-center gap-2 shrink-0">
                  {onLogout && currentProfile && !currentProfile.isGuest && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onLogout();
                      }}
                      className="flex items-center gap-1 text-[11px] font-semibold bg-neutral-900/[0.05] hover:bg-rose-500 hover:text-white text-neutral-800 px-2.5 py-1 rounded-full transition-colors"
                      title="Log out and return to onboarding"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </button>
                  )}

                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-full bg-neutral-900/[0.05] hover:bg-neutral-900/10 text-neutral-800 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <h2 className="relative text-xl font-bold font-heading mt-3 text-neutral-900">
                {step === 'basic' ? 'Welcome to Sampath Bank AutoScan' : 'Your Vehicle & Financial Profile'}
              </h2>
              <p className="relative text-xs text-orange-800/80 mt-1">
                {step === 'basic'
                  ? 'For personalized vehicle valuation & leasing rates.'
                  : 'For real-time lease affordability checks.'}
              </p>

              {/* Stepper indicators — generous padded tap target around a thin visual bar */}
              <div className="relative flex items-center gap-2 mt-4 -mx-2">
                <button
                  type="button"
                  onClick={() => setStep('basic')}
                  className="flex-1 py-2 px-2"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      step === 'basic' ? 'bg-[#f37c1e]' : 'bg-neutral-200'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setStep('financial')}
                  className="flex-1 py-2 px-2"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      step === 'financial' ? 'bg-[#f37c1e]' : 'bg-neutral-200'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Content Form */}
            <form onSubmit={handleSubmit} className="p-5 pt-4 space-y-4 overflow-y-auto flex-1 min-h-0 text-neutral-800">
          {step === 'basic' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kasun Jayawardena"
                    className="w-full pl-9 pr-3 py-2 text-sm glass-tile text-neutral-900 placeholder-neutral-400 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#f37c1e]/25 focus:border-[#f7b27a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Mobile Phone Number <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 077 123 4567"
                    className="w-full pl-9 pr-3 py-2 text-sm glass-tile text-neutral-900 placeholder-neutral-400 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#f37c1e]/25 focus:border-[#f7b27a]"
                  />
                </div>
                <p className="text-[11px] text-neutral-500 mt-1">
                  Used for Sampath Motor Show Pre-Approval SMS token.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. kasun@example.com"
                    className="w-full pl-9 pr-3 py-2 text-sm glass-tile text-neutral-900 placeholder-neutral-400 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#f37c1e]/25 focus:border-[#f7b27a]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-600 mb-1">
                  City / District in Sri Lanka
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-sm glass-tile text-neutral-900 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#f37c1e]/25 focus:border-[#f7b27a] [&>option]:bg-white"
                >
                  <option value="Colombo">Colombo (Western Province)</option>
                  <option value="Gampaha">Gampaha</option>
                  <option value="Kalutara">Kalutara</option>
                  <option value="Kandy">Kandy (Central Province)</option>
                  <option value="Galle">Galle (Southern Province)</option>
                  <option value="Matara">Matara</option>
                  <option value="Kurunegala">Kurunegala (North Western)</option>
                  <option value="Ratnapura">Ratnapura</option>
                  <option value="Anuradhapura">Anuradhapura</option>
                  <option value="Jaffna">Jaffna</option>
                  <option value="Other">Other District</option>
                </select>
              </div>

              {/* Guest Scan notice */}
              <div className="p-3 glass-tint-amber rounded-xl text-xs text-amber-800 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Guest Mode Available:</span> You can scan vehicles right now without financial details. Providing your salary profile unlocks personalized lease approvals!
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-neutral-500 hover:text-neutral-900 px-3 py-2 font-medium"
                >
                  Continue as Guest
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!name.trim()) {
                      setName('Motor Show Visitor');
                    }
                    if (!phone.trim()) {
                      setPhone('0770000000');
                    }
                    setStep('financial');
                  }}
                  className="ml-auto flex items-center gap-2 bg-gradient-to-r from-[#f37c1e] to-[#e86f12] hover:from-[#d4610c] hover:to-[#f37c1e] text-white text-xs font-semibold px-4 py-2.5 rounded-xl glow-brand-sm transition-colors"
                >
                  <span>Next: Financial & Vehicle Needs</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Step 2: Financial and Vehicle preferences */}
              <div>
                <label className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#e2660b]" />
                  Monthly Net Salary / Income Range
                </label>
                <div className="grid grid-cols-1 gap-1.5">
                  {SALARY_RANGES.map((range) => {
                    const isSelected = selectedSalaryRange.id === range.id;
                    return (
                      <button
                        key={range.id}
                        type="button"
                        onClick={() => setSelectedSalaryRange(range)}
                        className={`text-left px-3 py-2 rounded-xl transition-all flex items-center justify-between text-xs ${
                          isSelected
                            ? 'glass-tint-brand text-[#e2660b] font-semibold'
                            : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                        }`}
                      >
                        <span>{range.label}</span>
                        {isSelected && <Check className="w-4 h-4 text-[#e2660b] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10px] text-neutral-500 mt-1.5">
                  Max CBSL 40% lease cap for this range: ~{formatLKR(maxRecommended)} / mo
                </p>
              </div>

              {/* Family Size */}
              <div>
                <label className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-1.5">
                  <Users className="w-3.5 h-3.5 text-[#e2660b]" />
                  Family Size
                </label>
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {[
                    { count: 1, label: 'Single' },
                    { count: 2, label: 'Couple' },
                    { count: 4, label: 'Family' },
                    { count: 6, label: 'Large' },
                  ].map((item) => (
                    <button
                      key={item.count}
                      type="button"
                      onClick={() => setFamilySize(item.count)}
                      className={`p-2 rounded-xl text-center font-medium whitespace-nowrap transition-all ${
                        familySize === item.count
                          ? 'bg-[#f37c1e] text-white glow-brand-sm'
                          : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fuel Efficiency Preference */}
              <div>
                <label className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-1.5">
                  <Fuel className="w-3.5 h-3.5 text-emerald-600" />
                  Fuel Efficiency Priority
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: 'HIGH', label: 'High' },
                    { id: 'MEDIUM', label: 'Balanced' },
                    { id: 'ANY', label: 'Any' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setFuelPriority(p.id as any)}
                      className={`p-2 rounded-xl text-center font-medium whitespace-nowrap transition-all ${
                        fuelPriority === p.id
                          ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)]'
                          : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-neutral-500 mt-1.5">
                  High: 18+ km/l or EV · Balanced: 12–16 km/l
                </p>
              </div>

              {/* Preferred Fuel Type */}
              <div>
                <label className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-1.5">
                  <Car className="w-3.5 h-3.5 text-[#e2660b]" />
                  Preferred Powertrain
                </label>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {[
                    { id: 'ANY', label: 'Any' },
                    { id: 'HYBRID', label: 'Hybrid' },
                    { id: 'EV', label: 'Electric' },
                    { id: 'PETROL', label: 'Petrol' },
                    { id: 'DIESEL', label: 'Diesel' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPreferredFuelType(f.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        preferredFuelType === f.id
                          ? 'bg-[#f37c1e] text-white glow-brand-sm'
                          : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Safety Rating Priority */}
              <div>
                <label className="text-xs font-bold text-neutral-900 flex items-center gap-1.5 mb-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#e2660b]" />
                  Safety Rating Expectation
                </label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {[
                    { id: '5_STAR', label: '5-Star NCAP' },
                    { id: '4_STAR_PLUS', label: '4-Star+' },
                    { id: 'STANDARD', label: 'Standard' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSafetyPriority(s.id as any)}
                      className={`p-2 rounded-xl text-center font-medium transition-all ${
                        safetyPriority === s.id
                          ? 'bg-[#f37c1e] text-white glow-brand-sm'
                          : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Monthly Installment Slider */}
              <div className="glass-tint-brand p-3.5 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-neutral-900">
                    Comfortable Monthly Installment Target
                  </label>
                  <span className="text-sm font-extrabold text-[#e2660b]">
                    {formatLKR(targetInstallment)} / mo
                  </span>
                </div>
                <input
                  type="range"
                  min="30000"
                  max="350000"
                  step="5000"
                  value={targetInstallment}
                  onChange={(e) => setTargetInstallment(Number(e.target.value))}
                  style={{ background: `linear-gradient(to right, #f37c1e ${((targetInstallment - 30000) / (350000 - 30000)) * 100}%, #ece6df ${((targetInstallment - 30000) / (350000 - 30000)) * 100}%)` }}
                  className="w-full accent-[#f37c1e] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-neutral-500 mt-1">
                  <span>Rs. 30k</span>
                  <span>Rs. 100k</span>
                  <span>Rs. 200k</span>
                  <span>Rs. 350k+</span>
                </div>
                <p className="text-[11px] text-neutral-500 mt-2">
                  Based on your salary bracket, Sampath recommends staying under{' '}
                  <strong className="text-neutral-800">{formatLKR(maxRecommended)}</strong> to maintain comfortable living expenses.
                </p>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep('basic')}
                  className="text-xs text-neutral-500 hover:text-neutral-900 font-medium px-2 py-1"
                >
                  Back
                </button>

                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-[#f37c1e] to-[#e86f12] hover:from-[#d4610c] hover:to-[#f37c1e] text-white text-xs font-bold py-2.5 px-4 rounded-xl glow-brand-sm transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Profile & Calculate Live Leases</span>
                </button>
              </div>
            </>
          )}
        </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
