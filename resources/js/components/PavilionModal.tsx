import React from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { SAMPATH_MOTOR_SHOW_CONFIG } from '../data/salaryRanges';
import { X, MapPin, Phone, Gift, Clock, Check } from 'lucide-react';

interface PavilionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Lucide has no brand logos, so the WhatsApp glyph is inlined directly.
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413" />
  </svg>
);

export const PavilionModal: React.FC<PavilionModalProps> = ({ isOpen, onClose }) => {
  const dragControls = useDragControls();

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
            {/* Drag handle */}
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

              <button
                onClick={onClose}
                className="absolute top-1 right-5 p-1.5 rounded-full glass-tile text-neutral-800 hover:bg-neutral-900/[0.05] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <span className="relative inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-neutral-950 text-[10px] font-extrabold uppercase mb-2">
                Motor Show Pavilion
              </span>

              <h2 className="relative text-xl font-bold font-heading text-neutral-900">
                Sampath Bank Pavilion (Booth A-04)
              </h2>
            </div>

            {/* Content */}
            <div className="p-5 space-y-4 text-xs text-neutral-600 overflow-y-auto flex-1 min-h-0">
              {/* Location Card */}
              <div className="p-3.5 glass-tint-brand rounded-2xl flex items-start gap-3">
                <div className="p-2 rounded-xl bg-[#f37c1e] text-white shrink-0 glow-brand-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-neutral-900 text-sm">
                    Booth A-04, Main Hall Entrance
                  </div>
                  <div className="text-neutral-500 mt-0.5">
                    BMICH, Bauddhaloka Mawatha, Colombo 07
                  </div>
                  <div className="text-[11px] text-[#e2660b] font-semibold mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>9:00 AM – 8:00 PM Daily</span>
                  </div>
                </div>
              </div>

              {/* Exhibition Special Privileges */}
              <div className="space-y-2">
                <h3 className="font-bold text-neutral-900 uppercase tracking-wide flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-amber-600" />
                  <span>On-Site Privileges</span>
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl glass-tile flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-neutral-800">13.25% p.a. Rate</span>
                  </div>

                  <div className="p-2.5 rounded-xl glass-tile flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-neutral-800">0% Doc Fees</span>
                  </div>

                  <div className="p-2.5 rounded-xl glass-tile flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-neutral-800">Free GPS Tracker</span>
                  </div>

                  <div className="p-2.5 rounded-xl glass-tile flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold text-neutral-800">30-Min Approval</span>
                  </div>
                </div>
              </div>

              {/* Contact Direct Hotlines */}
              <div className="pt-2 border-t border-[#ebe5de] flex flex-col sm:flex-row gap-2">
                <a
                  href={`tel:${SAMPATH_MOTOR_SHOW_CONFIG.hotline}`}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl glass-tile hover:bg-neutral-900/[0.05] text-neutral-800 font-semibold text-xs transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#e2660b]" />
                  <span>{SAMPATH_MOTOR_SHOW_CONFIG.hotline}</span>
                </a>

                <a
                  href={`https://wa.me/94771234567?text=Hello%20Sampath%20Bank,%20I%20am%20at%20the%20Motor%20Show%20and%20scanned%20a%20vehicle`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
