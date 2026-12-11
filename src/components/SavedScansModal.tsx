import React, { useState } from 'react';
import { motion, AnimatePresence, useDragControls } from 'motion/react';
import { VehicleScanRecord } from '../types';
import { formatLKR } from '../utils/leasingCalculator';
import { X, Trash2, ExternalLink, Car, Scale } from 'lucide-react';

interface SavedScansModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedScans: VehicleScanRecord[];
  onRemoveScan: (id: string) => void;
  onSelectScan: (scan: VehicleScanRecord) => void;
  onClearAll?: () => void;
}

export const SavedScansModal: React.FC<SavedScansModalProps> = ({
  isOpen,
  onClose,
  savedScans,
  onRemoveScan,
  onSelectScan,
}) => {
  const [compareMode, setCompareMode] = useState(false);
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
            className="relative w-full max-w-3xl glass-strong glow-brand rounded-t-3xl overflow-hidden max-h-[85vh] flex flex-col safe-bottom"
          >
            {/* Drag handle */}
            <div
              onPointerDown={(e) => dragControls.start(e)}
              className="flex justify-center pt-2.5 pb-1.5 shrink-0 cursor-grab active:cursor-grabbing touch-none"
            >
              <div className="w-10 h-1.5 rounded-full bg-neutral-300" />
            </div>

            {/* Modal Header */}
            <div className="relative px-4 pb-3 pt-1 text-neutral-900 shrink-0 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-[#fff1e4] to-transparent pointer-events-none" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="p-2 rounded-xl bg-[#fff1e4] text-[#e2660b] shrink-0">
                    <Car className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold font-heading text-neutral-900 truncate">
                    Saved Vehicles ({savedScans.length})
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {savedScans.length >= 2 && (
                    <button
                      type="button"
                      onClick={() => setCompareMode(!compareMode)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        compareMode ? 'bg-amber-400 text-neutral-900' : 'glass-tile text-neutral-600 hover:bg-neutral-900/[0.05]'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{compareMode ? 'Exit Comparison' : 'Side-by-Side'}</span>
                    </button>
                  )}

                  <button
                    onClick={onClose}
                    className="p-1.5 rounded-full glass-tile text-neutral-600 hover:bg-neutral-900/[0.05] transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 min-h-0 text-neutral-800 space-y-4">
              {savedScans.length === 0 ? (
                <div className="text-center py-12 text-neutral-500 space-y-3">
                  <Car className="w-12 h-12 mx-auto text-neutral-600 stroke-1" />
                  <div className="font-semibold text-neutral-600 text-sm">
                    No vehicles saved yet
                  </div>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                    Scan vehicles across the Motor Show floor to save and compare them here.
                  </p>
                </div>
              ) : compareMode ? (
                /* Side-by-Side Comparison Grid */
                <div className="overflow-x-auto pb-2">
                  <div className="flex gap-4 min-w-[550px]">
                    {savedScans.map((item) => (
                      <div
                        key={item.id}
                        className="flex-1 glass-tile rounded-2xl p-3 space-y-3 flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-neutral-100">
                            <img
                              src={item.imageUrl}
                              alt={item.vehicle.model}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-1 left-1 bg-black/60 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                              {item.vehicle.yearRange}
                            </div>
                          </div>

                          <div>
                            <div className="text-xs font-bold text-neutral-900 truncate">
                              {item.vehicle.make} {item.vehicle.model}
                            </div>
                            <div className="text-[10px] text-neutral-500 truncate">
                              {item.vehicle.variantTrim}
                            </div>
                          </div>

                          {/* Market Value */}
                          <div className="p-2 bg-[#faf8f6] rounded-xl border border-[#ebe5de]">
                            <span className="text-[9px] text-neutral-500 uppercase font-semibold">Market Value</span>
                            <div className="font-extrabold text-neutral-900 text-xs">
                              {formatLKR(item.vehicle.estimatedMarketValueLKR.avg, true)}
                            </div>
                          </div>

                          {/* Sampath Monthly Rental */}
                          <div className="p-2 glass-tint-brand rounded-xl">
                            <span className="text-[9px] text-[#e2660b] uppercase font-semibold">Sampath Lease Rental</span>
                            <div className="font-extrabold text-[#e2660b] text-xs">
                              {formatLKR(item.lease.monthlyInstallment)} /mo
                            </div>
                          </div>

                          {/* Fuel Economy */}
                          <div className="text-[11px] text-neutral-600 flex items-center justify-between border-b border-[#ebe5de] pb-1.5">
                            <span className="text-neutral-500">Fuel:</span>
                            <strong className="text-neutral-800">{item.vehicle.fuelEfficiency.combinedKmPerLitre}</strong>
                          </div>

                          {/* Safety */}
                          <div className="text-[11px] text-neutral-600 flex items-center justify-between border-b border-[#ebe5de] pb-1.5">
                            <span className="text-neutral-500">Safety:</span>
                            <strong className="text-amber-600">{'★'.repeat(item.vehicle.safety.ratingStars)}</strong>
                          </div>

                          {/* Condition */}
                          <div className="text-[11px] text-neutral-600 flex items-center justify-between">
                            <span className="text-neutral-500">Condition:</span>
                            <strong className="text-emerald-600">{item.vehicle.conditionScore}/10</strong>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onSelectScan(item);
                            onClose();
                          }}
                          className="w-full py-2 bg-gradient-to-r from-[#f37c1e] to-[#e86f12] hover:from-[#d4610c] hover:to-[#f37c1e] text-white text-xs font-bold rounded-xl glow-brand-sm transition-colors"
                        >
                          View Full Details
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* List View */
                <div className="space-y-3">
                  {savedScans.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 glass-tile hover:bg-neutral-900/[0.05] rounded-2xl transition-all space-y-3"
                    >
                      {/* Thumbnail + identity + remove */}
                      <div className="flex items-start gap-3">
                        <div className="w-16 h-14 rounded-xl overflow-hidden bg-neutral-100 shrink-0">
                          <img
                            src={item.imageUrl}
                            alt={item.vehicle.model}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-bold text-neutral-900 truncate">
                            {item.vehicle.make} {item.vehicle.model}
                          </div>
                          <div className="text-[11px] text-neutral-500 truncate">
                            {item.vehicle.yearRange} • {item.vehicle.variantTrim} • {item.vehicle.bodyType}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveScan(item.id)}
                          className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Price stat chips */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 p-2 bg-[#faf8f6] rounded-xl border border-[#ebe5de]">
                          <div className="text-[9px] text-neutral-500 uppercase font-semibold">Market Value</div>
                          <div className="text-xs font-extrabold text-neutral-900">
                            {formatLKR(item.vehicle.estimatedMarketValueLKR.avg, true)}
                          </div>
                        </div>
                        <div className="flex-1 p-2 glass-tint-brand rounded-xl">
                          <div className="text-[9px] text-[#e2660b] uppercase font-semibold">Monthly Rental</div>
                          <div className="text-xs font-extrabold text-[#e2660b]">
                            {formatLKR(item.lease.monthlyInstallment)}/mo
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectScan(item);
                          onClose();
                        }}
                        className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#f37c1e] to-[#e86f12] hover:from-[#d4610c] hover:to-[#f37c1e] text-white text-xs font-semibold py-2 rounded-xl glow-brand-sm transition-colors"
                      >
                        <span>Details & Lease</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
