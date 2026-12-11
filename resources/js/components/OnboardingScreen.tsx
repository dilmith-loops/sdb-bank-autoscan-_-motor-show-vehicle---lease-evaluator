import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { withBasePath } from '../utils/basePath';
import { SampathLogo } from './SampathLogo';
import {
  Sparkles,
  User,
  UserPlus,
  ArrowRight,
  ArrowLeft,
  CarFront,
  Calculator,
  TrendingUp,
  ScanLine,
} from 'lucide-react';

interface OnboardingScreenProps {
  onFinish: (registeredName?: string) => void;
}

type SlideKind = 'snap' | 'price' | 'lease' | 'qr';

/** Phone-frame shell shared by the slide illustrations. */
const Phone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative z-10 w-[118px] h-[188px] rounded-[1.6rem] bg-neutral-900 border-[3px] border-neutral-700 shadow-2xl shadow-black/60 p-1.5">
    <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1.5 rounded-full bg-neutral-800 z-20" />
    <div className="relative w-full h-full rounded-[1.2rem] overflow-hidden bg-gradient-to-b from-neutral-800 to-neutral-950">
      {children}
    </div>
  </div>
);

const FloatCard: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <div className={`absolute z-20 rounded-xl bg-white text-left shadow-xl shadow-black/40 px-2.5 py-1.5 ${className}`}>
    {children}
  </div>
);

/** On-brand vector illustrations for each onboarding step (no third-party photography). */
const SlideVisual: React.FC<{ kind: SlideKind }> = ({ kind }) => {
  if (kind === 'snap') {
    return (
      <div className="relative">
        <Phone>
          <div className="absolute inset-3 flex items-center justify-center">
            {['top-0 left-0 border-t-2 border-l-2 rounded-tl-lg', 'top-0 right-0 border-t-2 border-r-2 rounded-tr-lg', 'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg', 'bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg'].map((c) => (
              <span key={c} className={`absolute w-4 h-4 border-[#f37c1e] ${c}`} />
            ))}
            <CarFront className="w-12 h-12 text-neutral-300" strokeWidth={1.4} />
            <span className="absolute left-0 right-0 h-px bg-[#ffa552] shadow-[0_0_8px_#ffa552] animate-scan-sweep" />
          </div>
        </Phone>
        <FloatCard className="-right-24 top-6">
          <p className="text-[8px] font-bold uppercase tracking-wider text-[#f37c1e]">AI Recognition</p>
          <p className="text-[11px] font-extrabold text-neutral-900">Toyota Prius</p>
        </FloatCard>
      </div>
    );
  }
  if (kind === 'price') {
    return (
      <div className="relative">
        <Phone>
          <div className="p-2.5 pt-5 space-y-2">
            <div className="h-14 rounded-lg bg-neutral-700/60 flex items-center justify-center">
              <CarFront className="w-8 h-8 text-neutral-300" strokeWidth={1.4} />
            </div>
            <div className="flex items-end gap-1 h-12 px-1">
              {[35, 55, 45, 70, 60, 85].map((h, i) => (
                <span key={i} className="flex-1 rounded-sm bg-gradient-to-t from-[#d4610c] to-[#ffa552]" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </Phone>
        <FloatCard className="-left-28 top-8">
          <p className="text-[8px] font-bold uppercase tracking-wider text-neutral-500">Estimated Price</p>
          <p className="text-[12px] font-extrabold text-neutral-900">LKR 12,850,000</p>
        </FloatCard>
        <FloatCard className="-right-16 bottom-6 flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          <span className="text-[10px] font-bold text-neutral-800">Market verified</span>
        </FloatCard>
      </div>
    );
  }
  if (kind === 'lease') {
    return (
      <div className="relative">
        <Phone>
          <div className="p-2.5 pt-5 space-y-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#f37c1e] flex items-center justify-center">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            {[70, 45, 85].map((w, i) => (
              <div key={i} className="space-y-1">
                <div className="h-1 w-10 rounded bg-neutral-600" />
                <div className="relative h-1.5 rounded-full bg-neutral-700">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-[#f37c1e]" style={{ width: `${w}%` }} />
                  <span className="absolute -top-[3px] w-3 h-3 rounded-full bg-white border-2 border-[#f37c1e]" style={{ left: `calc(${w}% - 6px)` }} />
                </div>
              </div>
            ))}
          </div>
        </Phone>
        <FloatCard className="-right-28 top-10">
          <p className="text-[8px] font-bold uppercase tracking-wider text-neutral-500">Monthly Lease</p>
          <p className="text-[12px] font-extrabold text-[#f37c1e]">LKR 245,000*</p>
        </FloatCard>
      </div>
    );
  }
  // QR
  const cells = Array.from({ length: 81 }, (_, i) => {
    const r = Math.floor(i / 9), c = i % 9;
    const finder = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
    return finder || ((r * 31 + c * 17 + r * c * 7) % 11 < 5);
  });
  return (
    <div className="relative">
      <Phone>
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white">
          <div className="relative grid grid-cols-9 gap-[1.5px] w-[78px] h-[78px]">
            {cells.map((on, i) => (
              <span key={i} className={on ? 'bg-neutral-900 rounded-[1px]' : ''} />
            ))}
            <img src={withBasePath('/sampath-emblem.png')} alt="" className="absolute inset-0 m-auto w-6 h-6 bg-white rounded-sm p-0.5" />
          </div>
          <span className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wider text-[#f37c1e]">
            <ScanLine className="w-3 h-3" /> Scan to start
          </span>
        </div>
      </Phone>
    </div>
  );
};

const SLIDES: { visual: SlideKind; title: string; description: string; badge: string }[] = [
  {
    visual: 'snap',
    title: 'Snap Any Vehicle',
    description:
      'Take a picture of any car at the Motor Show. AI identifies the make and model and shows an approximate Sri Lankan price.',
    badge: 'Step 1 of 4 · Snap',
  },
  {
    visual: 'price',
    title: 'See the Estimated Price',
    description:
      'Instantly get LKR valuations sourced from Ikman.lk & Riyasewana. Know exactly what a vehicle is worth before you negotiate.',
    badge: 'Step 2 of 4 · Price',
  },
  {
    visual: 'lease',
    title: 'Explore Your Lease',
    description:
      'Enter repayment details or a preferred monthly amount to see an indicative leasing payment, then share your details for follow-up.',
    badge: 'Step 3 of 4 · Explore',
  },
  {
    visual: 'qr',
    title: 'No App Download Required',
    description:
      'Accessible instantly through a QR code — simple and engaging to use while walking around the show floor.',
    badge: 'Step 4 of 4',
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onFinish }) => {
  const [view, setView] = useState<'slides' | 'register'>('slides');
  const [slide, setSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  // Auto-advance slides every 3.5s when on slides view
  useEffect(() => {
    if (view !== 'slides') return;
    const timer = setInterval(() => {
      setDirection(1);
      setSlide((prev) => (prev + 1) % SLIDES.length);
    }, 3500);

    return () => clearInterval(timer);
  }, [view, slide]);

  const goTo = (index: number) => {
    setDirection(index > slide ? 1 : -1);
    setSlide(index);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your name to register.');
      return;
    }
    setError('');
    onFinish(trimmed);
  };

  const current = SLIDES[slide];

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-[#f6f4f1] text-neutral-900 overflow-y-auto select-none py-5"
    >
      {/* Light brand backdrop */}
      <div className="absolute inset-0 app-shell-bg !absolute" />
      <div className="absolute inset-0 app-shell-grid" />

      {/* Top Bar */}
      <div className="relative w-full max-w-md px-5 flex items-center justify-between z-10 shrink-0">
        <SampathLogo size="sm" variant="color" />
        <button
          onClick={() => onFinish()}
          className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 px-3.5 py-2 rounded-full btn-secondary transition-all active:scale-95"
        >
          Skip
        </button>
      </div>

      {/* Central Content */}
      <div className="relative my-auto flex flex-col items-center justify-center px-5 z-10 w-full max-w-md pt-4">
        <AnimatePresence mode="wait">
          {view === 'slides' ? (
            <motion.div
              key="slides-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full flex flex-col items-center"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#fbd9bb] text-[#c2570a] text-[11px] font-bold tracking-wide uppercase shadow-sm mb-3">
                <span className="relative flex w-1.5 h-1.5">
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping" />
                  <span className="relative w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </span>
                <span>AutoScan AI · Motor Show Edition</span>
              </div>

              <h1 className="text-2xl font-extrabold font-heading tracking-tight text-neutral-900 mb-1 text-center">
                Vehicle Valuation &amp; Lease Evaluator
              </h1>
              <p className="text-sm text-neutral-500 mb-5 text-center">Find it. Value it. Finance it — in minutes.</p>

              {/* Slide Card */}
              <div className="relative w-full overflow-hidden" style={{ minHeight: 360 }}>
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={slide}
                    custom={direction}
                    initial={{ x: direction * 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: direction * -50, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full"
                  >
                    <div className="glass-strong rounded-3xl overflow-hidden text-center">
                      {/* Brand illustration banner */}
                      <div className="relative w-full h-52 sm:h-56 overflow-hidden bg-gradient-to-br from-[#fff1e4] via-[#fffaf5] to-[#ffe2c7] flex items-center justify-center">
                        <div className="absolute inset-0 viewfinder-grid pointer-events-none" />
                        <div className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-[#f37c1e]/20 blur-3xl pointer-events-none" />
                        <SlideVisual kind={current.visual} />
                      </div>

                      <div className="px-5 py-4 space-y-1.5">
                        <span className="text-[10px] font-bold tracking-widest uppercase text-[#e2660b]">
                          {current.badge}
                        </span>
                        <h2 className="text-lg font-bold text-neutral-900 leading-snug">{current.title}</h2>
                        <p className="text-[13px] text-neutral-500 leading-relaxed">{current.description}</p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Slide Dots */}
              <div className="flex items-center justify-center gap-2 mt-4">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    aria-label={`Go to slide ${i + 1}`}
                    className={`transition-all duration-300 rounded-full ${
                      i === slide ? 'w-6 h-2 bg-[#f37c1e]' : 'w-2 h-2 bg-neutral-300 hover:bg-neutral-400'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="register-view"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="w-full"
            >
              <div className="glass-strong rounded-3xl p-6">
                <div className="w-12 h-12 rounded-2xl bg-[#fff1e4] text-[#e2660b] flex items-center justify-center mb-4">
                  <UserPlus className="w-6 h-6" />
                </div>

                <h2 className="text-xl font-bold text-neutral-900 mb-1">What should we call you?</h2>
                <p className="text-[13px] text-neutral-500 leading-relaxed mb-5">
                  We&apos;ll personalise your vehicle report and Sampath leasing pre-approval.
                </p>

                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="space-y-1.5 text-left">
                    <label htmlFor="onb-name" className="text-xs font-semibold text-neutral-700">
                      Full name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400">
                        <User className="w-4 h-4" />
                      </div>
                      <input
                        id="onb-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (error) setError('');
                        }}
                        placeholder="e.g. Kasun Perera"
                        autoFocus
                        className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-white border border-[#e2dbd3] text-neutral-900 placeholder-neutral-400 text-[15px] font-medium focus:outline-none focus:border-[#f37c1e] focus:ring-4 focus:ring-[#f37c1e]/15 transition-all"
                      />
                    </div>
                    {error && <p className="text-xs text-rose-600 mt-1">{error}</p>}
                  </div>

                  <div className="p-3 rounded-xl glass-tint-brand text-[#9a4408] text-xs flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#f37c1e] shrink-0" />
                    <span>Your name appears on your Sampath Pre-Approval Pass.</span>
                  </div>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setView('slides');
                    }}
                    className="w-full text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 py-1 transition-colors flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom CTAs */}
      <div className="relative w-full max-w-md px-5 z-10 space-y-2.5 shrink-0 pt-4">
        {view === 'slides' && (
          <>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setView('register')}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-bold text-sm"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <button
              onClick={() => onFinish()}
              className="w-full py-2 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              Continue as guest
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};
