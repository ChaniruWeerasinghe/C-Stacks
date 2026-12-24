export interface StoryCardOptions {
  ownerName: string;
  giftCount: number;
  countdownLabel: string;
  daysLeft: number;
  shortLabel?: string;
  shareUrl: string;
  treeSnapshotDataUrl: string | null;
  isDarkMode: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load snapshot image"));
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function generateShareStoryCard(
  options: StoryCardOptions
): Promise<string> {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not initialize canvas for share card.");
  }

  const bg = options.isDarkMode ? "#101914" : "#F6F2EA";
  const ink = options.isDarkMode ? "#F4EFE6" : "#1D241F";
  const muted = options.isDarkMode ? "#B6C1B8" : "#566158";
  const pillBg = options.isDarkMode ? "#1A2820" : "#FFFDF9";
  const pillBorder = options.isDarkMode ? "#35493C" : "#D5B58E";

  // 1. Clean warm winter background with subtle atmospheric vignette (no ruled lines)
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const wash = ctx.createRadialGradient(
    width * 0.52,
    height * 0.42,
    80,
    width * 0.52,
    height * 0.48,
    height * 0.65
  );
  if (options.isDarkMode) {
    wash.addColorStop(0, "rgba(62,102,70,0.24)");
    wash.addColorStop(1, "rgba(16,25,20,0)");
  } else {
    wash.addColorStop(0, "rgba(255,254,250,0.85)");
    wash.addColorStop(1, "rgba(232,226,216,0.2)");
  }
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, width, height);

  // Subtle editorial border inset
  ctx.strokeStyle = options.isDarkMode
    ? "rgba(213,181,142,0.18)"
    : "rgba(94,113,75,0.22)";
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 36, 36, width - 72, height - 72, 32);
  ctx.stroke();

  // 2. Top Header Row
  ctx.fillStyle = ink;
  ctx.font = "italic 600 42px Georgia, 'Times New Roman', serif";
  ctx.fillText("Everpine", 84, 118);

  ctx.fillStyle = muted;
  ctx.font = "500 24px system-ui, -apple-system, sans-serif";
  const topRight =
    options.shortLabel ??
    (options.daysLeft > 0
      ? `${options.daysLeft} ${options.daysLeft === 1 ? "day" : "days"} to go`
      : "Open now");
  const topRightWidth = ctx.measureText(topRight).width;
  ctx.fillText(topRight, width - 84 - topRightWidth, 114);

  // 3. Tree Title
  ctx.fillStyle = ink;
  ctx.font = "italic 500 94px Georgia, 'Times New Roman', serif";
  const safeName =
    options.ownerName.length > 16
      ? `${options.ownerName.slice(0, 15)}…`
      : options.ownerName;
  ctx.fillText(`${safeName}'s`, 84, 240);
  ctx.fillText("tree", 84, 330);

  // 4. Live 3D Tree Snapshot
  if (options.treeSnapshotDataUrl) {
    try {
      const img = await loadImage(options.treeSnapshotDataUrl);
      const targetBoxW = 900;
      const targetBoxH = 660;
      const scale = Math.min(targetBoxW / img.width, targetBoxH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = (width - drawW) / 2;
      const dy = 355 + (targetBoxH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } catch {
      // Skip snapshot if image fails to load
    }
  }

  // 5. Bottom Gift Count & Countdown
  const countText =
    options.giftCount === 0
      ? "Waiting for the first gift."
      : options.giftCount === 1
        ? "1 wrapped gift so far."
        : `${options.giftCount} wrapped gifts so far.`;

  ctx.fillStyle = ink;
  ctx.font = "italic 500 44px Georgia, 'Times New Roman', serif";
  ctx.fillText(countText, 84, 1085);

  ctx.fillStyle = ink;
  ctx.font = "italic 400 40px Georgia, 'Times New Roman', serif";
  ctx.fillText(options.countdownLabel, 84, 1140);

  // 6. Share URL Pill & C-Stacks Credit
  ctx.fillStyle = muted;
  ctx.font = "500 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Send a gift here:", 84, 1196);

  const displayUrl = options.shareUrl.replace(/^https?:\/\//, "");
  ctx.font = "600 24px ui-monospace, SFMono-Regular, monospace";
  const urlW = Math.min(ctx.measureText(displayUrl).width + 54, width - 168);
  drawRoundedRect(ctx, 84, 1214, urlW, 56, 28);
  ctx.fillStyle = pillBg;
  ctx.fill();
  ctx.strokeStyle = pillBorder;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = ink;
  ctx.fillText(displayUrl, 111, 1250);

  ctx.fillStyle = muted;
  ctx.font = "500 20px system-ui, -apple-system, sans-serif";
  const credit = "by cstacks.app";
  const creditW = ctx.measureText(credit).width;
  ctx.fillText(credit, width - 84 - creditW, 1250);

  return canvas.toDataURL("image/png");
}
