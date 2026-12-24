"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Gift,
  Share2,
  Sun,
  Moon,
  RotateCcw,
  Copy,
  Download,
  Lock,
  Sparkles,
  Check,
  X,
  MessageCircle,
  TreePine,
} from "lucide-react";
import {
  ChristmasTreeRecord,
  DEFAULT_GIFT_DESIGN,
  DEFAULT_TREE_CUSTOMIZATION,
  GiftDesign,
  TREE_LIGHT_THEMES,
  TREE_ORNAMENT_THEMES,
  TREE_SNOW_LEVELS,
  TREE_STYLES,
  TREE_TOPPERS,
  TREE_TOPPER_FINISHES,
  TreeCustomization,
  TreeGift,
  TreeStyleId,
  getCountdownInfo,
  validateOptionalEmail,
  validatePersonName,
} from "@/lib/tree/types";
import {
  addGiftToTree,
  createSampleDemoTree,
  createTree,
  getLocalOwnerToken,
  getSavedOwnedTreeIds,
  getTreeById,
  isCloudStorageEnabled,
  removeLocalOwnerToken,
  sendKeepsakeEmail,
  verifyAndSaveOwnerToken,
} from "@/lib/tree/storage";
import {
  ChristmasTreeScene,
  ChristmasTreeSceneHandle,
  PreviewCardStage,
} from "@/components/tree/ChristmasTreeScene";
import { GiftCustomizerDrawer } from "@/components/tree/GiftCustomizerDrawer";
import { generateShareStoryCard } from "@/lib/tree/storyCard";

export function TreeExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const treeIdParam = searchParams.get("t");
  const ownerKeyParam = searchParams.get("k");

  const sceneRef = useRef<ChristmasTreeSceneHandle | null>(null);
  const createPanelRef = useRef<HTMLDivElement | null>(null);
  const ownerNameInputRef = useRef<HTMLInputElement | null>(null);

  // Theme state (default Winter Eve dark mode)
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Active tree state
  const [tree, setTree] = useState<ChristmasTreeRecord | null>(null);
  const [isLoadingTree, setIsLoadingTree] = useState(Boolean(treeIdParam));
  const [treeNotFound, setTreeNotFound] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [ownerTokenValue, setOwnerTokenValue] = useState<string | null>(null);
  const [savedOwnedTreeIds, setSavedOwnedTreeIds] = useState<string[]>([]);

  useEffect(() => {
    setSavedOwnedTreeIds(getSavedOwnedTreeIds());
  }, [treeIdParam]);

  // Create-tree form state
  const [newOwnerName, setNewOwnerName] = useState("");
  const [newOwnerTouched, setNewOwnerTouched] = useState(false);
  const [newOwnerEmail, setNewOwnerEmail] = useState("");
  const [newOwnerEmailTouched, setNewOwnerEmailTouched] = useState(false);
  const [selectedCreateStyle, setSelectedCreateStyle] =
    useState<TreeStyleId>("nordic-pine");
  const [treeCustomization, setTreeCustomization] = useState<TreeCustomization>(
    DEFAULT_TREE_CUSTOMIZATION
  );
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [createStep, setCreateStep] = useState<1 | 2>(1);
  const [isCreatingTree, setIsCreatingTree] = useState(false);

  // Send-a-gift drawer state (card-first choreography)
  const [isGiftDrawerOpen, setIsGiftDrawerOpen] = useState(false);
  const [previewCardStage, setPreviewCardStage] =
    useState<PreviewCardStage>("writing");
  const [draftCardText, setDraftCardText] = useState<{
    senderName: string;
    message: string;
  }>({ senderName: "", message: "" });
  const [draftGiftDesign, setDraftGiftDesign] =
    useState<GiftDesign>(DEFAULT_GIFT_DESIGN);
  const [isSubmittingGift, setIsSubmittingGift] = useState(false);
  const [newestGiftId, setNewestGiftId] = useState<string | null>(null);

  // Inspect / Unwrap gift modal state
  const [selectedGift, setSelectedGift] = useState<TreeGift | null>(null);

  // Christmas Day owner keepsake email unlock panel state
  const [unlockEmail, setUnlockEmail] = useState("");
  const [unlockEmailTouched, setUnlockEmailTouched] = useState(false);
  const [isSendingKeepsake, setIsSendingKeepsake] = useState(false);
  const [dismissedUnlockPanel, setDismissedUnlockPanel] = useState(false);

  // Share modal state
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [storyCardUrl, setStoryCardUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedCard, setSavedCard] = useState(false);

  // Single combined toast notification (supports optional inline viral CTA action)
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastAction, setToastAction] = useState<{
    label: string;
    onClick: () => void;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback(
    (
      msg: string,
      action?: { label: string; onClick: () => void },
      durationMs = 3400
    ) => {
      setToastMessage(msg);
      setToastAction(action ?? null);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToastMessage(null);
        setToastAction(null);
      }, durationMs);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Prevent C-Stacks main home background (/bg.png) from peeking through on mobile overscroll
  useEffect(() => {
    const prevBgImage = document.body.style.backgroundImage;
    const prevBgColor = document.body.style.backgroundColor;
    document.body.style.backgroundImage = "none";
    document.body.style.backgroundColor = isDarkMode ? "#0F1813" : "#F5F1EA";
    return () => {
      document.body.style.backgroundImage = prevBgImage;
      document.body.style.backgroundColor = prevBgColor;
    };
  }, [isDarkMode]);

  // Load tree whenever ?t=<id> changes
  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!treeIdParam) {
        setTree(null);
        setTreeNotFound(false);
        setIsLoadingTree(false);
        setIsGiftDrawerOpen(false);
        setSelectedGift(null);
        setIsOwner(false);
        return;
      }

      setIsLoadingTree(true);
      setTreeNotFound(false);

      try {
        let record = await getTreeById(treeIdParam);
        if (!record && treeIdParam.toLowerCase() === "demo26") {
          record = createSampleDemoTree();
        }
        if (cancelled) return;

        if (!record) {
          removeLocalOwnerToken(treeIdParam);
          setSavedOwnedTreeIds(getSavedOwnedTreeIds());
          setTree(null);
          setTreeNotFound(true);
        } else {
          setTree(record);
          let token = getLocalOwnerToken(record.id);
          if (!token && ownerKeyParam) {
            const valid = await verifyAndSaveOwnerToken(record.id, ownerKeyParam);
            if (valid) {
              token = ownerKeyParam;
              showToast("Owner access unlocked on this device.");
            }
          }
          // Strip private owner key from address bar so it never gets accidentally shared!
          if (ownerKeyParam && typeof window !== "undefined") {
            const cleanUrl = `${window.location.pathname}?t=${encodeURIComponent(record.id)}`;
            window.history.replaceState(null, "", cleanUrl);
          }
          if (!cancelled) {
            setIsOwner(Boolean(token));
            setOwnerTokenValue(token);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setTreeNotFound(true);
          showToast(
            err instanceof Error
              ? err.message
              : "Could not load this tree right now."
          );
        }
      } finally {
        if (!cancelled) setIsLoadingTree(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [treeIdParam, ownerKeyParam, showToast]);

  const ownerNameError = useMemo(
    () => validatePersonName(newOwnerName),
    [newOwnerName]
  );

  const ownerEmailError = useMemo(
    () => validateOptionalEmail(newOwnerEmail),
    [newOwnerEmail]
  );

  const countdown = useMemo(
    () => getCountdownInfo(tree?.unlockDate),
    [tree?.unlockDate]
  );

  const shareUrl = useMemo(() => {
    if (!tree) return "";
    if (typeof window !== "undefined") {
      return `${window.location.origin}/tree?t=${tree.id}`;
    }
    return `https://cstacks.app/tree?t=${tree.id}`;
  }, [tree]);

  const unlockEmailError = useMemo(() => {
    const trimmed = unlockEmail.trim();
    if (!trimmed) return "Please enter your email address.";
    return validateOptionalEmail(trimmed);
  }, [unlockEmail]);

  const handleSendKeepsakeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockEmailTouched(true);
    if (!tree || unlockEmailError || isSendingKeepsake) return;
    setIsSendingKeepsake(true);
    try {
      const res = await sendKeepsakeEmail({
        treeId: tree.id,
        ownerEmail: unlockEmail.trim(),
      });
      setDismissedUnlockPanel(true);
      showToast(
        res.count > 0
          ? `Sent all ${res.count} holiday notes to your email!`
          : "Email saved! Check your inbox."
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Could not send your keepsake email right now."
      );
    } finally {
      setIsSendingKeepsake(false);
    }
  };

  const handleNextCreateStep = () => {
    setNewOwnerTouched(true);
    setNewOwnerEmailTouched(true);
    if (ownerNameError) {
      ownerNameInputRef.current?.focus({ preventScroll: true });
      return;
    }
    if (ownerEmailError) return;
    setCreateStep(2);
    if (createPanelRef.current) {
      createPanelRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCreateTree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (createStep === 1) {
      handleNextCreateStep();
      return;
    }
    setNewOwnerTouched(true);
    setNewOwnerEmailTouched(true);
    if (ownerNameError) {
      // Smoothly scroll both the inner desktop panel and mobile viewport right back to the missing field
      if (createPanelRef.current) {
        createPanelRef.current.scrollTo({ top: 0, behavior: "smooth" });
      }
      if (ownerNameInputRef.current) {
        ownerNameInputRef.current.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        window.setTimeout(() => {
          ownerNameInputRef.current?.focus({ preventScroll: true });
        }, 280);
      }
      return;
    }
    if (ownerEmailError) return;
    if (isCreatingTree) return;

    setIsCreatingTree(true);
    try {
      const { tree: created, ownerToken } = await createTree({
        ownerName: newOwnerName.trim(),
        ownerEmail: newOwnerEmail.trim() || undefined,
        style: selectedCreateStyle,
        customization: treeCustomization,
      });
      setTree(created);
      setIsOwner(true);
      setOwnerTokenValue(ownerToken);
      setSavedOwnedTreeIds(getSavedOwnedTreeIds());
      router.push(`/tree?t=${created.id}`);
      showToast("Tree planted! Share your link.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not create your tree."
      );
    } finally {
      setIsCreatingTree(false);
    }
  };

  const handleStartOwnTree = useCallback(() => {
    setTree(null);
    setTreeNotFound(false);
    setIsLoadingTree(false);
    setIsGiftDrawerOpen(false);
    setSelectedGift(null);
    setIsOwner(false);
    setOwnerTokenValue(null);
    setIsShareOpen(false);
    setToastMessage(null);
    setToastAction(null);
    try {
      router.push("/tree");
      // Fallback for static exports / in-app WebViews where client-side RSC route changes can stall
      window.setTimeout(() => {
        if (typeof window !== "undefined" && window.location.search.includes("t=")) {
          window.location.assign("/tree");
        }
      }, 180);
    } catch {
      if (typeof window !== "undefined") {
        window.location.assign("/tree");
      }
    }
  }, [router]);

  const handleOpenDemo = () => {
    const sample = createSampleDemoTree();
    try {
      router.push(`/tree?t=${sample.id}`);
      window.setTimeout(() => {
        if (
          typeof window !== "undefined" &&
          !window.location.search.includes(sample.id)
        ) {
          window.location.assign(`/tree?t=${encodeURIComponent(sample.id)}`);
        }
      }, 180);
    } catch {
      if (typeof window !== "undefined") {
        window.location.assign(`/tree?t=${encodeURIComponent(sample.id)}`);
      }
    }
  };

  const handlePlaceGift = async (payload: {
    senderName: string;
    message: string;
    design: GiftDesign;
  }) => {
    if (!tree) return;
    setIsSubmittingGift(true);
    try {
      const added = await addGiftToTree({
        treeId: tree.id,
        senderName: payload.senderName,
        message: payload.message,
        design: payload.design,
        currentGiftCount: tree.gifts.length,
      });
      setTree((prev) =>
        prev ? { ...prev, gifts: [...prev.gifts, added] } : prev
      );
      setNewestGiftId(added.id);
      setIsGiftDrawerOpen(false);
      setPreviewCardStage("writing");
      setDraftCardText({ senderName: "", message: "" });
      setDraftGiftDesign(DEFAULT_GIFT_DESIGN);
      showToast(
        `Gift sent to ${tree.ownerName}!`,
        {
          label: "Start yours",
          onClick: handleStartOwnTree,
        },
        6200
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not place your gift."
      );
    } finally {
      setIsSubmittingGift(false);
    }
  };

  const handleOpenShareModal = async () => {
    if (!tree) return;
    setIsShareOpen(true);
    setStoryCardUrl(null);
    setIsGeneratingCard(true);
    try {
      const snapshot = sceneRef.current?.captureSnapshot() ?? null;
      const cardDataUrl = await generateShareStoryCard({
        ownerName: tree.ownerName,
        giftCount: tree.gifts.length,
        countdownLabel: countdown.label,
        daysLeft: countdown.daysLeft,
        shortLabel: countdown.shortLabel,
        shareUrl,
        treeSnapshotDataUrl: snapshot,
        isDarkMode,
      });
      setStoryCardUrl(cardDataUrl);
    } catch {
      showToast("Share card preview unavailable, but you can copy your link.");
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      showToast("Unable to copy link automatically.");
    }
  };

  const handleDownloadStoryCard = () => {
    if (!storyCardUrl || !tree) return;
    const link = document.createElement("a");
    link.href = storyCardUrl;
    link.download = `${tree.ownerName.toLowerCase().replace(/\s+/g, "-")}-christmas-tree.png`;
    link.click();
    setSavedCard(true);
    window.setTimeout(() => setSavedCard(false), 2200);
  };

  const handleWhatsAppShare = () => {
    if (!tree || !shareUrl) return;
    const text = `Send a wrapped gift to my winter tree — unlocks on Dec 25!\n${shareUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const activeTreeStyle: TreeStyleId = tree
    ? tree.style
    : selectedCreateStyle;

  const activeTreeCustomization: TreeCustomization = tree
    ? (tree.customization ?? DEFAULT_TREE_CUSTOMIZATION)
    : treeCustomization;

  const displayedGifts: TreeGift[] = tree ? tree.gifts : [];

  const formattedMadeDate = useMemo(() => {
    if (!tree) return "";
    try {
      return new Date(tree.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "December 2026";
    }
  }, [tree]);

  // Smooth atmospheric winter backdrop (no ruled lines)
  const canvasStyle: React.CSSProperties = isDarkMode
    ? {
        backgroundColor: "#0F1813",
        backgroundImage:
          "radial-gradient(circle at 56% 40%, rgba(58,98,66,0.26) 0%, rgba(20,34,26,0.14) 44%, rgba(15,24,19,0) 74%), radial-gradient(circle at 18% 82%, rgba(213,181,142,0.06) 0%, transparent 50%)",
      }
    : {
        backgroundColor: "#F5F1EA",
        backgroundImage:
          "radial-gradient(circle at 56% 38%, rgba(255,254,250,0.92) 0%, rgba(242,237,228,0.45) 48%, rgba(235,230,222,0.18) 80%), radial-gradient(circle at 20% 85%, rgba(220,228,232,0.22) 0%, transparent 52%)",
      };

  const primaryText = isDarkMode ? "text-[#F5EFE6]" : "text-[#1D241F]";
  const mutedText = isDarkMode ? "text-[#A7B5AA]" : "text-[#58635B]";
  const surfaceCard = isDarkMode
    ? "bg-[#15221B]/72 border-[#2D4135]/90 text-[#F5EFE6]"
    : "bg-[#FFFDF9]/78 border-[#E3D5C0]/90 text-[#1D241F]";

  return (
    <div
      style={canvasStyle}
      className={`min-h-dvh w-full relative overflow-x-hidden overflow-y-auto md:overflow-hidden overscroll-y-none transition-colors duration-500 ${primaryText}`}
    >
      {/* Solid fixed winter backdrop so body /bg.png never bleeds through on mobile overscroll */}
      <div
        aria-hidden="true"
        style={canvasStyle}
        className="fixed inset-0 -z-10 pointer-events-none"
      />
      {/* Top Editorial Navigation */}
      <header className="fixed top-0 inset-x-0 z-20 px-4 sm:px-8 py-3.5 sm:py-4 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-col items-start sm:flex-row sm:items-center gap-0.5 sm:gap-3 pointer-events-auto shrink-0">
          <a
            href="/tree"
            onClick={(e) => {
              e.preventDefault();
              handleStartOwnTree();
            }}
            className="font-serif italic text-[23px] sm:text-[28px] tracking-tight leading-none cursor-pointer hover:opacity-80 transition-opacity touch-manipulation"
          >
            Everpine
          </a>
          <span
            className={`hidden sm:inline-block h-4 w-px ${
              isDarkMode ? "bg-[#2E4236]" : "bg-[#D5C6B0]"
            }`}
          />
          <Link
            href="/"
            className={`inline-flex items-center text-[9.5px] sm:text-xs font-medium tracking-[0.12em] sm:tracking-wide uppercase leading-none transition-opacity hover:opacity-100 opacity-75 ${mutedText}`}
          >
            by C-Stacks
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto shrink-0">
          {tree && (
            <button
              type="button"
              onClick={handleOpenShareModal}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium backdrop-blur-md transition-all cursor-pointer ${
                isDarkMode
                  ? "bg-[#17251D]/85 border-[#2E4436] text-[#F5EFE6] hover:border-[#D4AE6A]"
                  : "bg-[#FFFDF9]/85 border-[#E2D4BF] text-[#1D241F] hover:border-[#5E714B]"
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => sceneRef.current?.resetCamera()}
            title="Reset camera angle"
            aria-label="Reset camera angle"
            className={`p-2 rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
              isDarkMode
                ? "bg-[#17251D]/85 border-[#2E4436] text-[#DCE3DD] hover:border-[#D4AE6A]"
                : "bg-[#FFFDF9]/85 border-[#E2D4BF] text-[#2F3832] hover:border-[#5E714B]"
            }`}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsDarkMode((prev) => !prev)}
            title={isDarkMode ? "Switch to Morning Linen" : "Switch to Winter Eve"}
            aria-label="Toggle light and dark theme"
            className={`p-2 rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
              isDarkMode
                ? "bg-[#17251D]/85 border-[#2E4436] text-[#D8B36A] hover:border-[#D4AE6A]"
                : "bg-[#FFFDF9]/85 border-[#E2D4BF] text-[#244727] hover:border-[#5E714B]"
            }`}
          >
            {isDarkMode ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Full-Viewport 3D Tree Stage (100% full-height on mobile & desktop — no clipping edge, snow flows behind card!) */}
      <div className="fixed inset-0 w-full h-dvh z-0">
        <ChristmasTreeScene
          ref={sceneRef}
          treeStyle={activeTreeStyle}
          treeCustomization={activeTreeCustomization}
          layoutOffset={isGiftDrawerOpen ? "right-panel" : "left-panel"}
          gifts={displayedGifts}
          previewGift={isGiftDrawerOpen ? draftGiftDesign : null}
          previewCardStage={previewCardStage}
          previewCardText={
            tree
              ? {
                  ownerName: tree.ownerName,
                  senderName: draftCardText.senderName,
                  message: draftCardText.message,
                }
              : undefined
          }
          selectedGiftId={selectedGift?.id ?? null}
          newestGiftId={newestGiftId}
          isDarkMode={isDarkMode}
          onSelectGift={(gift) => setSelectedGift(gift)}
        />
      </div>

      <main className="relative z-10 w-full min-h-dvh md:h-screen flex flex-col justify-end pt-20 md:pt-0 md:block pointer-events-none">
        {/* Left / Bottom Editorial Panel */}
        {!isGiftDrawerOpen && (
          <section className="relative md:fixed md:left-8 md:bottom-10 z-10 px-0 pb-0 md:p-0 w-full md:w-[348px] pointer-events-auto">
            {isLoadingTree ? (
              <div
                className={`w-full rounded-3xl border p-6 backdrop-blur-md shadow-lg ${surfaceCard}`}
              >
                <div className="h-7 w-40 rounded-lg bg-[#D5B58E]/25 animate-pulse mb-3" />
                <div className="h-4 w-56 rounded-lg bg-[#D5B58E]/20 animate-pulse" />
              </div>
            ) : treeNotFound ? (
              <div
                className={`w-full rounded-3xl border p-6 backdrop-blur-md shadow-lg space-y-4 ${surfaceCard}`}
              >
                <h1 className="font-serif italic text-3xl">Tree not found</h1>
                <p className={`text-sm leading-relaxed ${mutedText}`}>
                  This holiday link doesn&apos;t exist yet or may have been planted on
                  another device in local preview mode.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href="/tree"
                    onClick={(e) => {
                      e.preventDefault();
                      handleStartOwnTree();
                    }}
                    className="inline-flex items-center justify-center py-2.5 px-5 rounded-full bg-[#244727] hover:bg-[#1C381F] text-[#FAF7F2] text-sm font-medium cursor-pointer touch-manipulation"
                  >
                    Plant your own tree
                  </a>
                  <button
                    type="button"
                    onClick={handleOpenDemo}
                    className={`py-2.5 px-4 rounded-full border text-sm font-medium cursor-pointer ${
                      isDarkMode
                        ? "border-[#364D3E] hover:bg-[#1E2E25]"
                        : "border-[#D8C7AE] hover:bg-[#F3EBE0]"
                    }`}
                  >
                    View sample
                  </button>
                </div>
              </div>
            ) : tree ? (
              /* VIEWING A SHARED TREE */
              <div
                className={`w-full rounded-t-[28px] md:rounded-none border-t border-x md:border-0 px-5 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] md:p-0 backdrop-blur-md md:backdrop-blur-none shadow-xl md:shadow-none md:!bg-transparent ${surfaceCard}`}
              >
                {/* Mobile sheet grab handle */}
                <div
                  className={`md:hidden w-10 h-1 rounded-full mx-auto mb-3 ${
                    isDarkMode ? "bg-[#385042]" : "bg-[#D9CCB7]"
                  }`}
                />
                <div className="space-y-1">
                  <h1 className="font-serif italic text-[38px] sm:text-[46px] leading-[1.03] tracking-tight">
                    {tree.ownerName}&apos;s
                    <br />
                    tree
                  </h1>
                  <p className={`text-xs pt-1 ${mutedText}`}>
                    Planted {formattedMadeDate}
                  </p>
                </div>

                <div
                  className={`my-4 h-px w-full max-w-[240px] ${
                    isDarkMode ? "bg-[#2C3F33]" : "bg-[#DDD0BC]"
                  }`}
                />

                <div className="space-y-1 mb-5">
                  <p className="text-sm font-semibold">
                    {tree.gifts.length === 0
                      ? "Waiting for the first gift"
                      : tree.gifts.length === 1
                        ? "1 wrapped gift so far"
                        : `${tree.gifts.length} wrapped gifts so far`}
                  </p>
                  <p className={`text-xs leading-relaxed ${mutedText}`}>
                    {countdown.label}
                  </p>
                  {tree.gifts.length > 0 && (
                    <p className={`text-[11px] pt-0.5 ${mutedText}`}>
                      {tree.gifts.length > 10 && (
                        <span className="md:hidden">
                          Showing latest 10 boxes on mobile ·{" "}
                        </span>
                      )}
                      Tap any box to peek at its tag.
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftCardText({ senderName: "", message: "" });
                      setPreviewCardStage("writing");
                      setIsGiftDrawerOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#244727] hover:bg-[#1C381F] text-[#FAF7F2] text-sm font-medium shadow-md transition-all cursor-pointer"
                  >
                    <Gift className="w-4 h-4" />
                    Send a gift
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenShareModal}
                    className={`inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-full border text-sm font-medium transition-colors cursor-pointer ${
                      isDarkMode
                        ? "border-[#334A3B] bg-[#17251D]/80 hover:border-[#D4AE6A]"
                        : "border-[#D9C8AF] bg-[#FFFDF9]/80 hover:border-[#5E714B]"
                    }`}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <a
                    href="/tree"
                    onClick={(e) => {
                      e.preventDefault();
                      handleStartOwnTree();
                    }}
                    className="inline-flex items-center min-h-[36px] py-1.5 pr-2 -my-1.5 text-sm font-medium underline underline-offset-4 opacity-90 hover:opacity-100 cursor-pointer touch-manipulation"
                  >
                    Start your tree
                  </a>
                </div>
              </div>
            ) : (
              /* CREATE YOUR OWN TREE LANDING PANEL */
              <div
                ref={createPanelRef}
                className={`w-full max-h-[50dvh] overflow-y-auto md:max-h-[84vh] rounded-t-[26px] md:rounded-3xl border-t border-x md:border px-4 pt-2.5 pb-5 sm:px-6 sm:pt-4 md:p-6 backdrop-blur-md shadow-xl ${surfaceCard}`}
              >
                {/* Mobile sheet grab handle */}
                <div
                  className={`md:hidden w-9 h-1 rounded-full mx-auto mb-2 ${
                    isDarkMode ? "bg-[#385042]" : "bg-[#D9CCB7]"
                  }`}
                />

                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] md:text-[11px] font-medium mb-1.5 md:mb-2 border border-[#D5B58E]/50 bg-[#D5B58E]/15">
                  <TreePine className="w-3 h-3 text-[#5E714B] dark:text-[#D4AE6A]" />
                  <span>
                    {countdown.isUnlocked
                      ? "Christmas is here"
                      : countdown.totalHours <= 24
                        ? `${countdown.totalHours}h until Christmas`
                        : `${countdown.daysLeft} days until Christmas`}
                  </span>
                </div>

                <h1 className="font-serif italic text-[25px] sm:text-[32px] md:text-[38px] leading-[1.06] tracking-tight">
                  Plant your holiday tree
                </h1>
                <p className={`text-[11.5px] sm:text-sm mt-1 leading-relaxed ${mutedText}`}>
                  Friends write a card, wrap a 3D gift, and seal it for Dec 25.
                </p>

                <form onSubmit={handleCreateTree} className="mt-3 md:mt-5 space-y-3 md:space-y-4">
                  {/* Subtle 2-step indicator */}
                  <div className="flex items-center gap-2 text-[10.5px] font-medium">
                    <span
                      className={`px-2 py-0.5 rounded-full border ${
                        createStep === 1
                          ? isDarkMode
                            ? "border-[#D4AE6A]/70 bg-[#D4AE6A]/15 text-[#D4AE6A]"
                            : "border-[#244727] bg-[#244727]/10 text-[#244727]"
                          : mutedText
                      }`}
                    >
                      1. Details
                    </span>
                    <span className={`h-px w-3 ${isDarkMode ? "bg-[#2C3F33]" : "bg-[#DDD0BC]"}`} />
                    <span
                      className={`px-2 py-0.5 rounded-full border ${
                        createStep === 2
                          ? isDarkMode
                            ? "border-[#D4AE6A]/70 bg-[#D4AE6A]/15 text-[#D4AE6A]"
                            : "border-[#244727] bg-[#244727]/10 text-[#244727]"
                          : mutedText
                      }`}
                    >
                      2. Design
                    </span>
                  </div>

                  {createStep === 1 && (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="owner-name-input"
                          className="block text-[11px] md:text-xs font-medium mb-1"
                        >
                          Your name
                        </label>
                    <input
                      ref={ownerNameInputRef}
                      id="owner-name-input"
                      type="text"
                      value={newOwnerName}
                      onChange={(e) => {
                        setNewOwnerName(e.target.value);
                        if (!newOwnerTouched) setNewOwnerTouched(true);
                      }}
                      onBlur={() => setNewOwnerTouched(true)}
                      placeholder="Your name"
                      maxLength={32}
                      aria-invalid={Boolean(newOwnerTouched && ownerNameError)}
                      className={`w-full rounded-xl border px-3 py-2 md:px-3.5 md:py-2.5 text-[13px] md:text-sm outline-none transition-colors ${
                        newOwnerTouched && ownerNameError
                          ? isDarkMode
                            ? "bg-[#2A1B1E] border-[#E06C75] text-[#F5EFE6] placeholder:text-[#A88286] ring-2 ring-[#E06C75]/25"
                            : "bg-[#FDF4F5] border-[#B91C2E] text-[#1D241F] placeholder:text-[#9A6F74] ring-2 ring-[#B91C2E]/15"
                          : isDarkMode
                            ? "bg-[#1A2A21] border-[#32493B] text-[#F5EFE6] placeholder:text-[#7F9184] focus:border-[#D4AE6A]"
                            : "bg-[#FAF6EE] border-[#DECFAF] text-[#1D241F] placeholder:text-[#8A928B] focus:border-[#244727]"
                      }`}
                    />
                    {newOwnerTouched && ownerNameError && (
                      <p className="text-xs text-[#B91C2E] dark:text-[#F2848E] mt-1">
                        {ownerNameError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="owner-email-input"
                      className="block text-[11px] md:text-xs font-medium mb-1"
                    >
                      Email for Dec 25 unlock{" "}
                      <span className={`font-normal ${mutedText}`}>(optional)</span>
                    </label>
                    <input
                      id="owner-email-input"
                      type="email"
                      value={newOwnerEmail}
                      onChange={(e) => {
                        setNewOwnerEmail(e.target.value);
                        if (!newOwnerEmailTouched) setNewOwnerEmailTouched(true);
                      }}
                      onBlur={() => setNewOwnerEmailTouched(true)}
                      placeholder="you@example.com"
                      maxLength={120}
                      aria-invalid={Boolean(newOwnerEmailTouched && ownerEmailError)}
                      className={`w-full rounded-xl border px-3 py-2 md:px-3.5 md:py-2.5 text-[13px] md:text-sm outline-none transition-colors ${
                        newOwnerEmailTouched && ownerEmailError
                          ? isDarkMode
                            ? "bg-[#2A1B1E] border-[#E06C75] text-[#F5EFE6] placeholder:text-[#A88286] ring-2 ring-[#E06C75]/25 [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#2A1B1E] [&:-webkit-autofill]:[-webkit-text-fill-color:#F5EFE6]"
                            : "bg-[#FDF4F5] border-[#B91C2E] text-[#1D241F] placeholder:text-[#9A6F74] ring-2 ring-[#B91C2E]/15 [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#FDF4F5] [&:-webkit-autofill]:[-webkit-text-fill-color:#1D241F]"
                          : isDarkMode
                            ? "bg-[#1A2A21] border-[#32493B] text-[#F5EFE6] placeholder:text-[#7F9184] focus:border-[#D4AE6A] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#1A2A21] [&:-webkit-autofill]:[-webkit-text-fill-color:#F5EFE6]"
                            : "bg-[#FAF6EE] border-[#DECFAF] text-[#1D241F] placeholder:text-[#8A928B] focus:border-[#244727] [&:-webkit-autofill]:shadow-[inset_0_0_0_1000px_#FAF6EE] [&:-webkit-autofill]:[-webkit-text-fill-color:#1D241F]"
                      }`}
                    />
                    {newOwnerEmailTouched && ownerEmailError && (
                      <p className="text-xs text-[#B91C2E] dark:text-[#F2848E] mt-1">
                        {ownerEmailError}
                      </p>
                    )}
                      </div>

                      <button
                        type="button"
                        onClick={handleNextCreateStep}
                        className="w-full py-2.5 md:py-3 px-5 rounded-full bg-[#244727] hover:bg-[#1C381F] text-[#FAF7F2] text-[13px] md:text-sm font-medium shadow-md transition-all cursor-pointer"
                      >
                        Next: Design your tree
                      </button>
                    </div>
                  )}

                  {createStep === 2 && (
                    <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-xs font-medium ${mutedText}`}>
                        Tree style
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowMoreOptions((v) => !v)}
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold underline underline-offset-4 transition-opacity cursor-pointer ${
                          showMoreOptions
                            ? isDarkMode
                              ? "text-[#F5EFE6]/85 hover:text-[#F5EFE6]"
                              : "text-[#1D241F]/80 hover:text-[#1D241F]"
                            : isDarkMode
                              ? "text-[#D4AE6A] animate-pulse hover:opacity-100"
                              : "text-[#244727] animate-pulse hover:opacity-100"
                        }`}
                      >
                        <span
                          className={`inline-block w-1.5 h-1.5 rounded-full transition-opacity ${
                            isDarkMode ? "bg-[#D4AE6A]" : "bg-[#244727]"
                          } ${showMoreOptions ? "opacity-55" : "animate-pulse"}`}
                        />
                        <span>
                          {showMoreOptions ? "Hide details" : "More options"}
                        </span>
                      </button>
                    </div>
                    {/* All 5 styles neatly wrapped — zero hidden or clipped pills on mobile! */}
                    <div className="flex flex-wrap gap-1.5">
                      {TREE_STYLES.map((style) => {
                        const active = selectedCreateStyle === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setSelectedCreateStyle(style.id)}
                            title={style.subtitle}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 md:px-3 md:py-1.5 text-[11px] md:text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              active
                                ? isDarkMode
                                  ? "border-[#D4AE6A] bg-[#203328] text-[#F5EFE6]"
                                  : "border-[#244727] bg-[#F2EAE0] text-[#1D241F]"
                                : isDarkMode
                                  ? "border-[#2B3E32] bg-[#18261E] hover:border-[#4B6454]"
                                  : "border-[#E6D9C5] bg-[#FAF6EE] hover:border-[#8D9D7E]"
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: style.swatch }}
                            />
                            <span>{style.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {showMoreOptions && (
                    <div
                      className={`rounded-2xl border p-3.5 space-y-3 ${
                        isDarkMode
                          ? "bg-[#192820]/80 border-[#2B3E32]"
                          : "bg-[#F8F3EB]/85 border-[#E6DAC7]"
                      }`}
                    >
                      {/* Fairy Lights */}
                      <div>
                        <span className={`block text-[11px] font-medium mb-1.5 ${mutedText}`}>
                          Fairy lights
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {TREE_LIGHT_THEMES.map((lt) => {
                            const active = treeCustomization.lightTheme === lt.id;
                            return (
                              <button
                                key={lt.id}
                                type="button"
                                onClick={() =>
                                  setTreeCustomization((prev) => ({
                                    ...prev,
                                    lightTheme: lt.id,
                                  }))
                                }
                                className={`rounded-lg border py-1.5 px-1 flex flex-col items-center gap-1 text-[11px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? isDarkMode
                                      ? "border-[#D4AE6A] bg-[#24382D]"
                                      : "border-[#244727] bg-[#FFFDF9]"
                                    : isDarkMode
                                      ? "border-[#2C3F33] hover:border-[#4A6353]"
                                      : "border-[#E4D7C3] hover:border-[#8C9E7D]"
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                                  style={{ background: lt.swatch }}
                                />
                                <span>{lt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ornaments */}
                      <div>
                        <span className={`block text-[11px] font-medium mb-1.5 ${mutedText}`}>
                          Ornaments
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {TREE_ORNAMENT_THEMES.map((ot) => {
                            const active = treeCustomization.ornamentTheme === ot.id;
                            return (
                              <button
                                key={ot.id}
                                type="button"
                                onClick={() =>
                                  setTreeCustomization((prev) => ({
                                    ...prev,
                                    ornamentTheme: ot.id,
                                  }))
                                }
                                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? isDarkMode
                                      ? "border-[#D4AE6A] bg-[#24382D]"
                                      : "border-[#244727] bg-[#FFFDF9]"
                                    : isDarkMode
                                      ? "border-[#2C3F33] hover:border-[#4A6353]"
                                      : "border-[#E4D7C3] hover:border-[#8C9E7D]"
                                }`}
                              >
                                {ot.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Topper Shape */}
                      <div>
                        <span className={`block text-[11px] font-medium mb-1.5 ${mutedText}`}>
                          Topper shape
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {TREE_TOPPERS.map((tp) => {
                            const active = treeCustomization.topperShape === tp.id;
                            return (
                              <button
                                key={tp.id}
                                type="button"
                                onClick={() =>
                                  setTreeCustomization((prev) => ({
                                    ...prev,
                                    topperShape: tp.id,
                                  }))
                                }
                                className={`rounded-lg border py-1.5 px-1 text-[11px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? isDarkMode
                                      ? "border-[#D4AE6A] bg-[#24382D] text-[#F5EFE6]"
                                      : "border-[#244727] bg-[#FFFDF9] text-[#1D241F]"
                                    : isDarkMode
                                      ? "border-[#2C3F33] hover:border-[#4A6353]"
                                      : "border-[#E4D7C3] hover:border-[#8C9E7D]"
                                }`}
                              >
                                {tp.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Topper Finish */}
                      <div>
                        <span className={`block text-[11px] font-medium mb-1.5 ${mutedText}`}>
                          Topper finish
                        </span>
                        <div className="grid grid-cols-4 gap-1.5">
                          {TREE_TOPPER_FINISHES.map((tf) => {
                            const active = treeCustomization.topperFinish === tf.id;
                            return (
                              <button
                                key={tf.id}
                                type="button"
                                onClick={() =>
                                  setTreeCustomization((prev) => ({
                                    ...prev,
                                    topperFinish: tf.id,
                                  }))
                                }
                                className={`rounded-lg border py-1.5 px-1 flex flex-col items-center gap-1 text-[11px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? isDarkMode
                                      ? "border-[#D4AE6A] bg-[#24382D]"
                                      : "border-[#244727] bg-[#FFFDF9]"
                                    : isDarkMode
                                      ? "border-[#2C3F33] hover:border-[#4A6353]"
                                      : "border-[#E4D7C3] hover:border-[#8C9E7D]"
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: tf.hex }}
                                />
                                <span>{tf.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tree Snow Level */}
                      <div>
                        <span className={`block text-[11px] font-medium mb-1.5 ${mutedText}`}>
                          Tree snow
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          {TREE_SNOW_LEVELS.map((sl) => {
                            const active = treeCustomization.snowLevel === sl.id;
                            return (
                              <button
                                key={sl.id}
                                type="button"
                                onClick={() =>
                                  setTreeCustomization((prev) => ({
                                    ...prev,
                                    snowLevel: sl.id,
                                  }))
                                }
                                className={`rounded-lg border py-1.5 text-[11px] font-medium transition-all cursor-pointer ${
                                  active
                                    ? isDarkMode
                                      ? "border-[#D4AE6A] bg-[#24382D]"
                                      : "border-[#244727] bg-[#FFFDF9]"
                                    : isDarkMode
                                      ? "border-[#2C3F33] hover:border-[#4A6353]"
                                      : "border-[#E4D7C3] hover:border-[#8C9E7D]"
                                }`}
                              >
                                {sl.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCreateStep(1)}
                      className={`py-2.5 md:py-3 px-4 rounded-full border text-[13px] md:text-sm font-medium transition-colors cursor-pointer shrink-0 ${
                        isDarkMode
                          ? "border-[#32493B] text-[#F5EFE6] hover:bg-[#1C2C23]"
                          : "border-[#D8C8B0] text-[#1D241F] hover:bg-[#F3ECE0]"
                      }`}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isCreatingTree}
                      className="flex-1 py-2.5 md:py-3 px-5 rounded-full bg-[#244727] hover:bg-[#1C381F] disabled:opacity-55 text-[#FAF7F2] text-[13px] md:text-sm font-medium shadow-md transition-all cursor-pointer"
                    >
                      {isCreatingTree ? "Planting your tree..." : "Create my tree"}
                    </button>
                  </div>
                    </div>
                  )}
                </form>

                <div className="mt-2.5 md:mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-3.5">
                    {savedOwnedTreeIds.length > 0 && (
                      <a
                        href={`/tree?t=${encodeURIComponent(savedOwnedTreeIds[0])}`}
                        onClick={(e) => {
                          e.preventDefault();
                          const targetId = savedOwnedTreeIds[0];
                          try {
                            router.push(`/tree?t=${encodeURIComponent(targetId)}`);
                            window.setTimeout(() => {
                              if (
                                typeof window !== "undefined" &&
                                !window.location.search.includes(targetId)
                              ) {
                                window.location.assign(
                                  `/tree?t=${encodeURIComponent(targetId)}`
                                );
                              }
                            }, 180);
                          } catch {
                            if (typeof window !== "undefined") {
                              window.location.assign(
                                `/tree?t=${encodeURIComponent(targetId)}`
                              );
                            }
                          }
                        }}
                        className={`font-semibold underline underline-offset-4 cursor-pointer ${
                          isDarkMode
                            ? "text-[#D4AE6A] hover:text-[#E2C284]"
                            : "text-[#244727] hover:text-[#1C381F]"
                        }`}
                      >
                        Open your tree
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenDemo}
                      className="font-medium underline underline-offset-4 opacity-85 hover:opacity-100 cursor-pointer"
                    >
                      Try sample tree
                    </button>
                  </div>
                  {!isCloudStorageEnabled() && (
                    <span className={`text-[11px] ${mutedText}`}>
                      Local preview mode
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* 2-Step Card-First Gift Customizer Drawer */}
      {tree && isGiftDrawerOpen && (
        <GiftCustomizerDrawer
          ownerName={tree.ownerName}
          design={draftGiftDesign}
          isDarkMode={isDarkMode}
          isSubmitting={isSubmittingGift}
          onChangeDesign={setDraftGiftDesign}
          onCardStageChange={setPreviewCardStage}
          onCardTextChange={setDraftCardText}
          onClose={() => {
            setIsGiftDrawerOpen(false);
            setPreviewCardStage("writing");
            setDraftCardText({ senderName: "", message: "" });
          }}
          onSubmit={handlePlaceGift}
        />
      )}

      {/* Inspect / Unwrap Gift Modal */}
      {selectedGift && tree && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#101914]/55 backdrop-blur-sm"
          onClick={() => setSelectedGift(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border p-6 shadow-2xl ${surfaceCard}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className={`text-xs uppercase tracking-wider font-medium ${mutedText}`}>
                  Gift tag
                </span>
                <h3 className="font-serif italic text-3xl mt-0.5">
                  From {selectedGift.senderName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGift(null)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close gift details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isOwner && countdown.isUnlocked ? (
              <div
                className={`mt-5 rounded-2xl border p-5 ${
                  isDarkMode
                    ? "bg-[#1C2C23] border-[#3A4F40]"
                    : "bg-[#F4ECDF] border-[#D9C3A3]"
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-medium text-[#5E714B] dark:text-[#D4AE6A] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Unwrapped holiday note</span>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedGift.message}
                </p>
              </div>
            ) : (
              <div
                className={`mt-5 rounded-2xl border p-5 text-center space-y-2 ${
                  isDarkMode
                    ? "bg-[#1B2B22] border-[#304538]"
                    : "bg-[#F7F1E7] border-[#E3D4BE]"
                }`}
              >
                <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-[#B91C2E]/12 text-[#B91C2E] dark:text-[#F2848E]">
                  <Lock className="w-4 h-4" />
                </div>
                <p className="text-sm font-medium">
                  {countdown.isUnlocked
                    ? `Private note for ${tree.ownerName}`
                    : "Sealed until December 25"}
                </p>
                <p className={`text-xs ${mutedText}`}>
                  {countdown.isUnlocked
                    ? `Only ${tree.ownerName} can unwrap and read this card using their private owner link.`
                    : `Only ${tree.ownerName} will be able to unwrap this note on Christmas Day.`}
                </p>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedGift(null)}
                className="py-2.5 px-5 rounded-full bg-[#244727] hover:bg-[#1C381F] text-[#FAF7F2] text-xs font-medium cursor-pointer"
              >
                Back to tree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Tree & Story Card Modal */}
      {isShareOpen && tree && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#101914]/60 backdrop-blur-sm"
          onClick={() => setIsShareOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-3xl border p-4 sm:p-6 shadow-2xl max-h-[90dvh] overflow-y-auto ${surfaceCard}`}
          >
            <div className="flex items-start justify-between gap-3 mb-3.5 sm:mb-4">
              <div className="min-w-0">
                <h3 className="font-serif italic text-[26px] sm:text-3xl leading-tight">
                  Share {tree.ownerName}&apos;s tree
                </h3>
                <p className={`text-xs mt-1 ${mutedText}`}>
                  Send on WhatsApp or post the Story card so friends send gifts.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsShareOpen(false)}
                className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Close share dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Live Generated Story Card Preview */}
            <div
              className={`rounded-2xl border overflow-hidden mb-3.5 sm:mb-4 aspect-[4/5] flex items-center justify-center ${
                isDarkMode
                  ? "bg-[#0F1813] border-[#2E4236]"
                  : "bg-[#F4EEE4] border-[#E2D4BF]"
              }`}
            >
              {isGeneratingCard ? (
                <div className={`text-xs ${mutedText}`}>
                  Preparing your Story card...
                </div>
              ) : storyCardUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={storyCardUrl}
                  alt={`${tree.ownerName}'s shareable tree card`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className={`text-xs ${mutedText}`}>
                  Preview unavailable
                </div>
              )}
            </div>

            {/* Copyable Link Row */}
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 mb-3.5 sm:mb-4 ${
                isDarkMode
                  ? "bg-[#1A2A21] border-[#304538]"
                  : "bg-[#FAF6EE] border-[#E0D2BC]"
              }`}
            >
              <span className="text-xs font-mono truncate flex-1 opacity-85 min-w-0">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#244727] text-[#FAF7F2] text-xs font-medium whitespace-nowrap cursor-pointer shrink-0"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 px-3 sm:px-4 rounded-full bg-[#244727] hover:bg-[#1C381F] text-[#FAF7F2] text-xs font-medium whitespace-nowrap cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                disabled={!storyCardUrl}
                onClick={handleDownloadStoryCard}
                className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 sm:py-3 px-3 sm:px-4 rounded-full border text-xs font-medium whitespace-nowrap disabled:opacity-50 transition-colors cursor-pointer ${
                  savedCard
                    ? "bg-[#244727] border-[#244727] text-[#FAF7F2]"
                    : isDarkMode
                      ? "border-[#354B3D] hover:bg-[#1F3127]"
                      : "border-[#D8C7AE] hover:bg-[#F3EBE0]"
                }`}
              >
                {savedCard ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 shrink-0" />
                    <span className="sm:hidden">Save Card</span>
                    <span className="hidden sm:inline">Save Story Card</span>
                  </>
                )}
              </button>
            </div>

            {/* Owner-only private unwrap key backup link (for opening gifts on another phone on Dec 25) */}
            {isOwner && ownerTokenValue && (
              <div
                className={`mt-3.5 pt-3 border-t flex items-center justify-between gap-2.5 ${
                  isDarkMode ? "border-[#2A3E31]" : "border-[#E6DAC7]"
                }`}
              >
                <p className={`text-[11px] leading-snug ${mutedText}`}>
                  Save your private owner link to unwrap gifts from any device on Dec 25.
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        `${shareUrl}&k=${encodeURIComponent(ownerTokenValue)}`
                      );
                      showToast("Private unwrap link copied — keep it just for yourself!");
                    } catch {
                      showToast("Could not copy private link.");
                    }
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    isDarkMode
                      ? "border-[#D4AE6A]/55 text-[#D4AE6A] hover:bg-[#D4AE6A]/10"
                      : "border-[#244727]/45 text-[#244727] hover:bg-[#244727]/8"
                  }`}
                >
                  <Lock className="w-3 h-3" />
                  <span>Private key</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Christmas Day Minimal White Keepsake Email Unlock Panel (owners on/after Dec 25) */}
      {tree && isOwner && countdown.isUnlocked && !dismissedUnlockPanel && tree.gifts.length > 0 && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0F1813]/65 backdrop-blur-sm">
          <div className="relative w-full max-w-[430px] rounded-[26px] border border-[#E8E1D4] bg-[#FFFFFF] px-7 pt-9 pb-7 text-center shadow-2xl overflow-hidden text-[#1D241F]">
            <button
              type="button"
              onClick={() => setDismissedUnlockPanel(true)}
              aria-label="Skip for now"
              className="absolute top-4 right-4 p-1.5 rounded-full text-[#5C665F] hover:bg-[#F3EFE6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#EEF3EE] border border-[#D4DFD4] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#244727]" />
            </div>

            <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#B89146] mb-1.5">
              December 25 · {tree.gifts.length} gift{tree.gifts.length === 1 ? "" : "s"} ready
            </p>
            <h2 className="font-serif italic text-[34px] leading-[1.06] text-[#1D241F] mb-2">
              Your gifts are ready
            </h2>
            <p className="text-[13px] text-[#5C665F] mb-5 max-w-[310px] mx-auto leading-relaxed">
              Enter your email to receive a keepsake copy of every sealed note under your tree.
            </p>

            <form onSubmit={handleSendKeepsakeEmail} className="space-y-3 text-left">
              <div>
                <label
                  htmlFor="keepsake-email-input"
                  className="block text-[11px] font-medium text-[#5C665F] mb-1"
                >
                  Your email address
                </label>
                <input
                  id="keepsake-email-input"
                  type="email"
                  value={unlockEmail}
                  onChange={(e) => {
                    setUnlockEmail(e.target.value);
                    if (!unlockEmailTouched) setUnlockEmailTouched(true);
                  }}
                  onBlur={() => setUnlockEmailTouched(true)}
                  placeholder="you@example.com"
                  maxLength={120}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors ${
                    unlockEmailTouched && unlockEmailError
                      ? "bg-[#FDF4F5] border-[#B91C2E] text-[#1D241F]"
                      : "bg-[#FDFCF9] border-[#DCD4C6] text-[#1D241F] focus:border-[#244727]"
                  }`}
                />
                {unlockEmailTouched && unlockEmailError && (
                  <p className="text-xs text-[#B91C2E] mt-1">{unlockEmailError}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSendingKeepsake}
                className="w-full py-3 px-5 rounded-full bg-[#244727] hover:bg-[#1B361E] disabled:opacity-55 text-[#FFFFFF] text-[13.5px] font-medium cursor-pointer"
              >
                {isSendingKeepsake ? "Sending your keepsake..." : "Send my gifts & unwrap"}
              </button>
            </form>

            <p className="mt-3 text-[11px] text-[#7D867E]">
              Used only once to deliver your Christmas Day keepsake.
            </p>
          </div>
        </div>
      )}

      {/* Single Combined Theme-Matched Toast (only for key events & errors) */}
      {toastMessage && (
        <div className="fixed inset-x-3 top-3.5 sm:top-auto sm:bottom-5 z-50 flex justify-center pointer-events-none">
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-auto inline-flex items-center gap-2.5 max-w-full sm:max-w-[440px] px-4 py-2 rounded-full border shadow-xl text-xs font-medium leading-snug backdrop-blur-md ${
              isDarkMode
                ? "bg-[#1C2E24]/95 border-[#3A5444] text-[#F5EFE6]"
                : "bg-[#1D241F]/95 border-[#344238] text-[#FAF7F2]"
            }`}
          >
            <span className="truncate sm:whitespace-normal">{toastMessage}</span>
            {toastAction && (
              <button
                type="button"
                onClick={toastAction.onClick}
                className={`shrink-0 whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  isDarkMode
                    ? "bg-[#D4AE6A] text-[#121D17] hover:bg-[#E0BE7D]"
                    : "bg-[#FAF7F2] text-[#1D241F] hover:bg-[#EFE6D6]"
                }`}
              >
                {toastAction.label}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
