import * as THREE from "three";

export interface LiveCardData {
  ownerName: string;
  senderName: string;
  message: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(" ").filter((w) => w.length > 0);
    if (words.length === 0) {
      lines.push("");
      if (lines.length >= maxLines) return lines;
      continue;
    }

    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines) {
          lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
          return lines;
        }
      } else {
        current = test;
      }
    }
    if (current) {
      lines.push(current);
      if (lines.length >= maxLines) return lines;
    }
  }

  return lines.slice(0, maxLines);
}

/**
 * Draws a rich, tactile editorial holiday greeting card onto a reusable CanvasTexture
 * so the 3D card above the gift box updates live with every keystroke.
 */
export function drawLiveGreetingCardCanvas(
  canvas: HTMLCanvasElement,
  data: LiveCardData
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 1. Warm ivory cotton paper backdrop
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#FDF9F1");
  bg.addColorStop(0.55, "#F9F3E7");
  bg.addColorStop(1, "#F1E8D7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle cotton fiber speckles
  for (let i = 0; i < 420; i++) {
    const x = (i * 137 + 19) % w;
    const y = (i * 89 + 41) % h;
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(165, 140, 108, 0.055)" : "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(x, y, 2, 1);
  }

  // Soft watermark snowflake accents in corners
  const drawSnowWatermark = (cx: number, cy: number, r: number) => {
    ctx.save();
    ctx.strokeStyle = "rgba(94, 113, 75, 0.12)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
      ctx.stroke();
    }
    ctx.restore();
  };
  drawSnowWatermark(w - 64, 62, 22);
  drawSnowWatermark(62, h - 60, 18);

  // 2. Double antique-brass editorial frame
  ctx.strokeStyle = "rgba(182, 144, 72, 0.72)";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.strokeStyle = "rgba(182, 144, 72, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(30, 30, w - 60, h - 60);

  // Small diamond corner flourishes
  const corners = [
    [30, 30],
    [w - 30, 30],
    [30, h - 30],
    [w - 30, h - 30],
  ];
  ctx.fillStyle = "#C49A45";
  corners.forEach(([cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 5);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();
  });

  // 3. Header ("HOLIDAY NOTE" + "To <ownerName>")
  ctx.fillStyle = "#5E714B";
  ctx.font = "600 15px system-ui, -apple-system, sans-serif";
  ctx.fillText("EVERPINE  ·  WINTER NOTE", 52, 66);

  ctx.fillStyle = "#1D241F";
  ctx.font = "italic 600 38px Georgia, 'Times New Roman', serif";
  const safeOwner =
    data.ownerName.trim().length > 18
      ? `${data.ownerName.trim().slice(0, 17)}…`
      : data.ownerName.trim() || "Friend";
  ctx.fillText(`To ${safeOwner},`, 52, 114);

  // Hairline divider below header
  ctx.strokeStyle = "rgba(196, 154, 69, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(52, 132);
  ctx.lineTo(w - 52, 132);
  ctx.stroke();

  // 4. Live typed message body
  const trimmedMsg = data.message.trim();
  if (trimmedMsg.length > 0) {
    ctx.fillStyle = "#262E28";
    ctx.font = "italic 25px Georgia, 'Times New Roman', serif";
    const lines = wrapText(ctx, trimmedMsg, w - 110, 6);
    lines.forEach((line, idx) => {
      ctx.fillText(line, 54, 174 + idx * 34);
    });
  } else {
    ctx.fillStyle = "rgba(92, 102, 94, 0.5)";
    ctx.font = "italic 24px Georgia, 'Times New Roman', serif";
    ctx.fillText("Your holiday wish appears", 54, 198);
    ctx.fillText("right here as you type…", 54, 232);
  }

  // 5. Dashed signature rule & sender name
  ctx.save();
  ctx.strokeStyle = "rgba(155, 138, 114, 0.45)";
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(52, h - 88);
  ctx.lineTo(w - 135, h - 88);
  ctx.stroke();
  ctx.restore();

  const safeSender = data.senderName.trim();
  ctx.fillStyle = safeSender ? "#1D241F" : "rgba(92, 102, 94, 0.5)";
  ctx.font = "italic 600 26px Georgia, 'Times New Roman', serif";
  ctx.fillText(
    safeSender ? `— ${safeSender}` : "— Your name",
    54,
    h - 50
  );

  // 6. Embossed crimson wax seal in bottom-right corner
  const sx = w - 82;
  const sy = h - 72;
  ctx.fillStyle = "#A31C2A";
  ctx.beginPath();
  ctx.arc(sx, sy, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(218, 180, 104, 0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, 21, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#FAF5EB";
  ctx.font = "italic 700 20px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("E", sx, sy + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

export function createLiveGreetingCardTexture(
  data: LiveCardData
): { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture } {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 440;
  drawLiveGreetingCardCanvas(canvas, data);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { canvas, texture };
}
