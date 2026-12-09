"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, ChevronDown, Check } from "lucide-react";

const CATEGORIES = ["Tool Request", "Bug Report", "General Feedback"] as const;

export default function FeedbackModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Tool Request");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const nameError =
    name.length > 0 && /\d/.test(name) ? "Name cannot contain numbers." : null;
  const emailError =
    email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? "Please enter a valid email address."
      : null;

  const isValid =
    name.trim().length > 0 &&
    !nameError &&
    email.trim().length > 0 &&
    !emailError &&
    message.trim().length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setToast("Please fill in all fields without errors.");
      setTimeout(() => setToast(null), 3500);
      return;
    }

    const subject = `[C-Stacks ${category}] from ${name.trim()}`;
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Category: ${category}`,
      "",
      "Message:",
      message.trim(),
    ].join("\n");

    const mailtoUrl = `mailto:hello@cstacks.app?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailtoUrl;
    setToast("Opening your email client with the formatted message.");
    setTimeout(() => {
      setToast(null);
      setOpen(false);
    }, 2500);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-4 py-2 rounded-full bg-white/10 border border-white/15 text-white text-xs sm:text-sm font-medium hover:bg-white/15 transition-colors cursor-pointer"
      >
        Feedback
      </button>

      {open &&
        mounted &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            onClick={() => setOpen(false)}
          >
          <div
            className="relative w-full max-w-md rounded-2xl bg-[#111111] border border-white/15 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                Send Feedback or Request
              </h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {toast && (
              <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white">
                {toast}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-white/40"
                />
                {nameError && (
                  <p className="mt-1 text-xs text-red-400">{nameError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Your Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-white/40"
                />
                {emailError && (
                  <p className="mt-1 text-xs text-red-400">{emailError}</p>
                )}
              </div>

              {/* Custom Dropdown */}
              <div className="relative">
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Topic
                </label>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white flex items-center justify-between focus:outline-none focus:border-white/40"
                >
                  <span>{category}</span>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>
                {dropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#181818] border border-white/15 shadow-xl overflow-hidden z-20">
                    {CATEGORIES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setCategory(item);
                          setDropdownOpen(false);
                        }}
                        className="w-full px-3.5 py-2 text-left text-sm text-gray-200 hover:bg-white/10 flex items-center justify-between"
                      >
                        <span>{item}</span>
                        {category === item && (
                          <Check className="w-3.5 h-3.5 text-white" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about a tool you need or an issue you found..."
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-white/40 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={!isValid}
                className="w-full py-2.5 rounded-full bg-white text-neutral-900 text-sm font-semibold hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Send to hello@cstacks.app
              </button>
            </form>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
