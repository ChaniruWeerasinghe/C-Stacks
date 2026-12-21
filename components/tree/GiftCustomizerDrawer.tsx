"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Gift, Check } from "lucide-react";
import {
  GIFT_COLORS,
  GIFT_MATERIALS,
  GIFT_SHAPES,
  GiftDesign,
  GiftShapeId,
  RIBBON_COLORS,
  validateGiftMessage,
  validatePersonName,
} from "@/lib/tree/types";
import type { PreviewCardStage } from "@/components/tree/ChristmasTreeScene";

interface GiftCustomizerDrawerProps {
  ownerName: string;
  design: GiftDesign;
  isDarkMode: boolean;
  isSubmitting: boolean;
  onChangeDesign: (next: GiftDesign) => void;
  onCardStageChange: (stage: PreviewCardStage) => void;
  onCardTextChange?: (data: { senderName: string; message: string }) => void;
  onValidationError?: (msg: string) => void;
  onClose: () => void;
  onSubmit: (payload: {
    senderName: string;
    message: string;
    design: GiftDesign;
  }) => Promise<void>;
}

function ShapeIcon({ shape }: { shape: GiftShapeId }) {
  if (shape === "tall") {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M9 6.5L14 4l5 2.5v15L14 24l-5-2.5v-15Z" strokeLinejoin="round" />
        <path d="M9 6.5L14 9l5-2.5M14 9v15" strokeLinejoin="round" />
      </svg>
    );
  }
  if (shape === "flat") {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4.5 13L14 8.5L23.5 13v4.5L14 22L4.5 17.5V13Z" strokeLinejoin="round" />
        <path d="M4.5 13L14 17.5L23.5 13M14 17.5V22" strokeLinejoin="round" />
      </svg>
    );
  }
  if (shape === "hatbox") {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <ellipse cx="14" cy="9.5" rx="7.5" ry="3.2" />
        <path d="M6.5 9.5v9c0 1.8 3.36 3.2 7.5 3.2s7.5-1.4 7.5-3.2v-9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 9.5L14 5.5l8 4v9.5l-8 4-8-4V9.5Z" strokeLinejoin="round" />
      <path d="M6 9.5l8 4 8-4M14 13.5V23" strokeLinejoin="round" />
    </svg>
  );
}

export function GiftCustomizerDrawer({
  ownerName,
  design,
  isDarkMode,
  isSubmitting,
  onChangeDesign,
  onCardStageChange,
  onCardTextChange,
  onValidationError,
  onClose,
  onSubmit,
}: GiftCustomizerDrawerProps) {
  // Card comes FIRST, then box wrapping!
  const [step, setStep] = useState<"card" | "box">("card");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [senderName, setSenderName] = useState("");
  const [message, setMessage] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [messageTouched, setMessageTouched] = useState(false);

  const senderNameInputRef = useRef<HTMLInputElement | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  const nameError = useMemo(() => validatePersonName(senderName), [senderName]);
  const messageError = useMemo(() => validateGiftMessage(message), [message]);

  const activeColorLabel =
    GIFT_COLORS.find((c) => c.hex.toLowerCase() === design.color.toLowerCase())
      ?.label ?? "Custom";
  const activeRibbonLabel =
    RIBBON_COLORS.find(
      (r) => r.hex.toLowerCase() === design.ribbon.toLowerCase()
    )?.label ?? "Ribbon";
  const activeMaterialLabel =
    GIFT_MATERIALS.find((m) => m.id === design.material)?.label ?? "Kraft";
  const activeShapeLabel =
    GIFT_SHAPES.find((s) => s.id === design.shape)?.label ?? "Square";

  const surfaceClass = isDarkMode
    ? "bg-[#15221B]/88 border-[#2F4437] text-[#F5EFE6]"
    : "bg-[#FFFDF9]/92 border-[#E4D7C3] text-[#1D241F]";

  const tileIdleClass = isDarkMode
    ? "bg-[#1C2C23] border-[#2C3F33] text-[#E6E0D5] hover:border-[#5E714B]"
    : "bg-[#F6F0E6] border-[#E8DCC9] text-[#1D241F] hover:border-[#5E714B]";

  const tileActiveClass = isDarkMode
    ? "bg-[#F5EFE6] border-[#F5EFE6] text-[#15221B]"
    : "bg-[#1D241F] border-[#1D241F] text-[#FAF7F2]";

  const mutedText = isDarkMode ? "text-[#A7B5AA]" : "text-[#5C665E]";

  const validateCardFields = (): boolean => {
    setNameTouched(true);
    setMessageTouched(true);

    if (nameError) {
      senderNameInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      window.setTimeout(() => {
        senderNameInputRef.current?.focus({ preventScroll: true });
      }, 220);
      onValidationError?.(nameError);
      return false;
    }
    if (messageError) {
      messageInputRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      window.setTimeout(() => {
        messageInputRef.current?.focus({ preventScroll: true });
      }, 220);
      onValidationError?.(messageError);
      return false;
    }
    return true;
  };

  // Smooth choreography: card tucks down INTO the opening 3D gift box, then lid snaps shut!
  const handleProceedToBox = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTransitioning) return;
    if (!validateCardFields()) return;

    setIsTransitioning(true);
    onCardStageChange("tuck-in");
    window.setTimeout(() => {
      setStep("box");
      setIsTransitioning(false);
    }, 520);
    window.setTimeout(() => {
      onCardStageChange("sealed");
    }, 920);
  };

  // Reverse choreography: 3D gift box lid opens, card floats OUT toward screen, floating card returns!
  const handleEditCard = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    onCardStageChange("pull-out");
    window.setTimeout(() => {
      setStep("card");
      setIsTransitioning(false);
    }, 580);
    window.setTimeout(() => {
      onCardStageChange("writing");
    }, 760);
  };

  const handleFinalSeal = async () => {
    if (isSubmitting || isTransitioning) return;
    if (!validateCardFields()) {
      setStep("card");
      onCardStageChange("writing");
      return;
    }
    await onSubmit({
      senderName: senderName.trim(),
      message: message.trim(),
      design,
    });
  };

  return (
    <aside
      className={`fixed inset-x-0 bottom-0 md:inset-y-4 md:right-4 md:left-auto md:w-[412px] z-30 rounded-t-[24px] md:rounded-3xl border-t border-x md:border shadow-2xl backdrop-blur-md flex flex-col max-h-[45dvh] md:max-h-[calc(100vh-2rem)] overflow-hidden transition-colors ${surfaceClass}`}
      aria-label="Send a holiday gift"
    >
      {/* Mobile sheet grab handle */}
      <div
        className={`md:hidden w-9 h-1 rounded-full mx-auto mt-2 shrink-0 ${
          isDarkMode ? "bg-[#385042]" : "bg-[#D9CCB7]"
        }`}
      />

      {/* Header */}
      <div className="px-4 md:px-6 pt-2 md:pt-5 pb-2 md:pb-3 flex items-start justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <span className={`text-[10px] md:text-[11px] font-medium uppercase tracking-widest ${mutedText}`}>
            {step === "card" ? "Step 1 of 2 · Card" : "Step 2 of 2 · Wrap"}
          </span>
          <h2 className="font-serif italic text-[22px] md:text-[27px] leading-tight tracking-tight truncate">
            {step === "card" ? `Write for ${ownerName}` : `Wrap for ${ownerName}`}
          </h2>
          {step === "box" && (
            <p className={`text-[11px] md:text-xs mt-0.5 truncate ${mutedText}`}>
              {activeShapeLabel} · {activeMaterialLabel} · {activeColorLabel} · {activeRibbonLabel}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`p-1.5 md:p-2 rounded-full transition-colors cursor-pointer shrink-0 ${
            isDarkMode
              ? "hover:bg-[#22352A] text-[#C8D2CA]"
              : "hover:bg-[#EFE6D8] text-[#454E47]"
          }`}
          aria-label="Close gift panel"
        >
          <X className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {step === "card" ? (
          <motion.form
            key="card-step"
            onSubmit={handleProceedToBox}
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={
              isTransitioning
                ? { opacity: 0, x: -75, y: -12, scale: 0.72, rotate: -6 }
                : { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }
            }
            exit={{ opacity: 0, x: -65, scale: 0.8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            {/* Floating Stationery Card Surface (compact & scrollable on mobile) */}
            <div className="flex-1 overflow-y-auto px-4 md:px-5 pb-2.5 md:pb-4">
              <div
                className={`rounded-2xl border p-3 md:p-5 space-y-2.5 md:space-y-4 shadow-inner relative ${
                  isDarkMode
                    ? "bg-[#1A2A21]/92 border-[#3A4F41]"
                    : "bg-[#FAF5EB] border-[#DFCFBA]"
                }`}
              >
                {/* Decorative crimson wax seal badge */}
                <div className="flex items-center justify-between border-b pb-2 md:pb-2.5 border-dashed border-[#D5B58E]/40">
                  <div>
                    <span className={`text-[9px] md:text-[10px] uppercase tracking-widest block ${mutedText}`}>
                      Holiday Card
                    </span>
                    <span className="font-serif italic text-base md:text-lg leading-tight">
                      To {ownerName}
                    </span>
                  </div>
                  <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#B41E2D] border border-[#D4AE6A]/60 flex items-center justify-center shadow-sm">
                    <Gift className="w-3 h-3 md:w-3.5 md:h-3.5 text-[#FAF5EB]" />
                  </div>
                </div>

                {/* Message Note */}
                <div>
                  <div className="flex items-center justify-between mb-1 md:mb-1.5">
                    <label htmlFor="gift-note" className="text-[11px] md:text-xs font-medium">
                      Your note
                    </label>
                    <span className={`text-[10px] md:text-[11px] ${mutedText}`}>
                      {message.length}/400
                    </span>
                  </div>
                  <textarea
                    ref={messageInputRef}
                    id="gift-note"
                    rows={3}
                    value={message}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMessage(val);
                      onCardTextChange?.({ senderName, message: val });
                      if (!messageTouched) setMessageTouched(true);
                    }}
                    onBlur={() => setMessageTouched(true)}
                    placeholder={`Write a warm wish for ${ownerName}...`}
                    maxLength={400}
                    aria-invalid={Boolean(messageTouched && messageError)}
                    className={`w-full rounded-xl border px-3 py-2 md:px-3.5 md:py-3 md:min-h-[126px] text-[13px] md:text-sm outline-none resize-none transition-colors ${
                      messageTouched && messageError
                        ? isDarkMode
                          ? "bg-[#2A1B1E] border-[#E06C75] text-[#F5EFE6] placeholder:text-[#A88286] ring-2 ring-[#E06C75]/25"
                          : "bg-[#FDF4F5] border-[#B91C2E] text-[#1D241F] placeholder:text-[#9A6F74] ring-2 ring-[#B91C2E]/15"
                        : isDarkMode
                          ? "bg-[#15221B] border-[#32493B] text-[#F5EFE6] placeholder:text-[#7F9184] focus:border-[#D4AE6A]"
                          : "bg-[#FFFDF9] border-[#DECFAF] text-[#1D241F] placeholder:text-[#8A928B] focus:border-[#244727]"
                    }`}
                  />
                  {messageTouched && messageError && (
                    <p className="text-xs text-[#B91C2E] dark:text-[#F2848E] mt-1.5">
                      {messageError}
                    </p>
                  )}
                </div>

                {/* Sender Name */}
                <div>
                  <label
                    htmlFor="gift-sender-name"
                    className="block text-xs font-medium mb-1.5"
                  >
                    Signed by
                  </label>
                  <input
                    ref={senderNameInputRef}
                    id="gift-sender-name"
                    type="text"
                    value={senderName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSenderName(val);
                      onCardTextChange?.({ senderName: val, message });
                      if (!nameTouched) setNameTouched(true);
                    }}
                    onBlur={() => setNameTouched(true)}
                    placeholder="Your name"
                    maxLength={32}
                    aria-invalid={Boolean(nameTouched && nameError)}
                    className={`w-full rounded-xl border px-3 py-2 md:px-3.5 md:py-2.5 text-[13px] md:text-sm outline-none transition-colors ${
                      nameTouched && nameError
                        ? isDarkMode
                          ? "bg-[#2A1B1E] border-[#E06C75] text-[#F5EFE6] placeholder:text-[#A88286] ring-2 ring-[#E06C75]/25"
                          : "bg-[#FDF4F5] border-[#B91C2E] text-[#1D241F] placeholder:text-[#9A6F74] ring-2 ring-[#B91C2E]/15"
                        : isDarkMode
                          ? "bg-[#15221B] border-[#32493B] text-[#F5EFE6] placeholder:text-[#7F9184] focus:border-[#D4AE6A]"
                          : "bg-[#FFFDF9] border-[#DECFAF] text-[#1D241F] placeholder:text-[#8A928B] focus:border-[#244727]"
                    }`}
                  />
                  {nameTouched && nameError && (
                    <p className="text-xs text-[#B91C2E] dark:text-[#F2848E] mt-1.5">
                      {nameError}
                    </p>
                  )}
                </div>

                <p className={`text-[10px] md:text-[11px] ${mutedText}`}>
                  Stays sealed inside the box until December 25.
                </p>
              </div>
            </div>

            <div
              className={`px-4 md:px-6 py-2.5 md:py-4 border-t shrink-0 ${
                isDarkMode ? "border-[#2A3E31]" : "border-[#EAE0CF]"
              }`}
            >
              <button
                type="submit"
                disabled={isTransitioning}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 md:py-3.5 px-5 rounded-full bg-[#244727] hover:bg-[#1D3A20] disabled:opacity-65 text-[#FAF7F2] text-[13px] md:text-sm font-medium tracking-wide transition-all shadow-md cursor-pointer"
              >
                <span>{isTransitioning ? "Placing card inside..." : "Wrap the box"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.form>
        ) : (
          <motion.div
            key="box-step"
            initial={{ opacity: 0, y: 18 }}
            animate={
              isTransitioning
                ? { opacity: 0, y: 16 }
                : { opacity: 1, y: 0 }
            }
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-3 md:pb-5 space-y-3.5 md:space-y-5">
              {/* Box Shape */}
              <div>
                <span className={`block text-[10px] md:text-xs font-medium uppercase tracking-wider mb-1.5 md:mb-2.5 ${mutedText}`}>
                  Box shape
                </span>
                <div className="grid grid-cols-4 gap-1.5 md:gap-2">
                  {GIFT_SHAPES.map((s) => {
                    const active = design.shape === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onChangeDesign({ ...design, shape: s.id })}
                        className={`rounded-xl border py-2 md:py-3 px-1.5 md:px-2 flex flex-col items-center justify-center gap-1 md:gap-1.5 transition-all cursor-pointer ${
                          active ? tileActiveClass : tileIdleClass
                        }`}
                      >
                        <ShapeIcon shape={s.id} />
                        <span className="text-[11px] md:text-xs font-medium">{s.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wrapping Paper */}
              <div>
                <span className={`block text-[10px] md:text-xs font-medium uppercase tracking-wider mb-1.5 md:mb-2.5 ${mutedText}`}>
                  Wrapping paper
                </span>
                <div className="grid grid-cols-3 md:grid-cols-2 gap-1.5 md:gap-2">
                  {GIFT_MATERIALS.map((m) => {
                    const active = design.material === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onChangeDesign({ ...design, material: m.id })}
                        className={`rounded-xl border px-2.5 py-2 md:px-3.5 md:py-2.5 text-left transition-all cursor-pointer ${
                          active ? tileActiveClass : tileIdleClass
                        }`}
                      >
                        <div className="text-xs md:text-sm font-medium leading-tight">
                          {m.label}
                        </div>
                        <div
                          className={`text-[10px] md:text-[11px] mt-0.5 truncate ${
                            active ? "opacity-80" : mutedText
                          }`}
                        >
                          {m.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Box Color */}
              <div>
                <div className="flex items-center justify-between mb-1.5 md:mb-2.5">
                  <span className={`text-[10px] md:text-xs font-medium uppercase tracking-wider ${mutedText}`}>
                    Box color
                  </span>
                  <span className="text-[11px] md:text-xs font-medium">{activeColorLabel}</span>
                </div>
                <div className="flex flex-wrap gap-2 md:gap-2.5">
                  {GIFT_COLORS.map((c) => {
                    const active =
                      design.color.toLowerCase() === c.hex.toLowerCase();
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        onClick={() => onChangeDesign({ ...design, color: c.hex })}
                        className={`w-7 h-7 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                          active
                            ? isDarkMode
                              ? "ring-2 ring-offset-2 ring-[#F5EFE6] ring-offset-[#15221B] scale-105"
                              : "ring-2 ring-offset-2 ring-[#1D241F] ring-offset-[#FFFDF9] scale-105"
                            : "hover:scale-105 border border-black/10"
                        }`}
                        style={{ backgroundColor: c.hex }}
                        aria-label={`Select box color ${c.label}`}
                      >
                        {active && (
                          <Check
                            className={`w-4 h-4 ${
                              c.id === "warm-ivory" || c.id === "kraft-tan"
                                ? "text-[#1D241F]"
                                : "text-[#FFFDF9]"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ribbon Color */}
              <div>
                <div className="flex items-center justify-between mb-1.5 md:mb-2.5">
                  <span className={`text-[10px] md:text-xs font-medium uppercase tracking-wider ${mutedText}`}>
                    Ribbon
                  </span>
                  <span className="text-[11px] md:text-xs font-medium">{activeRibbonLabel}</span>
                </div>
                <div className="flex flex-wrap gap-2 md:gap-2.5">
                  {RIBBON_COLORS.map((r) => {
                    const active =
                      design.ribbon.toLowerCase() === r.hex.toLowerCase();
                    return (
                      <button
                        key={r.id}
                        type="button"
                        title={r.label}
                        onClick={() => onChangeDesign({ ...design, ribbon: r.hex })}
                        className={`w-7 h-7 md:w-9 md:h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                          active
                            ? isDarkMode
                              ? "ring-2 ring-offset-2 ring-[#F5EFE6] ring-offset-[#15221B] scale-105"
                              : "ring-2 ring-offset-2 ring-[#1D241F] ring-offset-[#FFFDF9] scale-105"
                            : "hover:scale-105 border border-black/10"
                        }`}
                        style={{ backgroundColor: r.hex }}
                        aria-label={`Select ribbon ${r.label}`}
                      >
                        {active && (
                          <Check
                            className={`w-4 h-4 ${
                              r.id === "ivory" || r.id === "silver"
                                ? "text-[#1D241F]"
                                : "text-[#FFFDF9]"
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div
              className={`px-4 md:px-6 py-2.5 md:py-4 border-t flex items-center justify-between gap-3 shrink-0 ${
                isDarkMode ? "border-[#2A3E31]" : "border-[#EAE0CF]"
              }`}
            >
              <button
                type="button"
                disabled={isTransitioning}
                onClick={handleEditCard}
                className="inline-flex items-center gap-1.5 text-[13px] md:text-sm font-medium underline underline-offset-4 opacity-85 hover:opacity-100 disabled:opacity-50 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Edit card
              </button>
              <button
                type="button"
                disabled={isSubmitting || isTransitioning}
                onClick={handleFinalSeal}
                className="inline-flex items-center justify-center gap-2 py-2.5 md:py-3 px-4 md:px-5 rounded-full bg-[#244727] hover:bg-[#1D3A20] disabled:opacity-55 text-[#FAF7F2] text-[13px] md:text-sm font-medium transition-all shadow-md cursor-pointer"
              >
                <Gift className="w-4 h-4" />
                {isSubmitting ? "Placing..." : "Seal & place gift"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
