import vendettaMaskUrl from '../assets/vendetta-mask.jpg';
import { TRANSLATIONS } from '../data/i18n';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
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

function drawCornerFlourish(ctx, x, y, sx, sy, goldGrad) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = goldGrad;
  ctx.fillStyle = goldGrad;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // French Empire / Luxury Gala concave corner notch + sculpted diamond rosette
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(0, 66);
  ctx.lineTo(0, 26);
  ctx.arc(0, 0, 26, Math.PI * 0.5, 0, true);
  ctx.lineTo(66, 0);
  ctx.stroke();

  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8, 54);
  ctx.lineTo(8, 30);
  ctx.arc(0, 0, 31, Math.PI * 0.42, 0.08, true);
  ctx.lineTo(54, 8);
  ctx.stroke();

  // Delicate 4-petal sculpted diamond rosette nested in the corner
  ctx.save();
  ctx.translate(12, 12);
  ctx.rotate(Math.PI * 0.25);
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3.2, -5.5, 0, -11);
    ctx.quadraticCurveTo(-3.2, -5.5, 0, 0);
    ctx.fill();
  }
  drawPearl(ctx, 0, 0, 3.2);
  ctx.restore();

  // Subtle seed pearls along arm ends
  drawPearl(ctx, 68, 0, 2.2);
  drawPearl(ctx, 0, 68, 2.2);

  ctx.restore();
}

function drawPearl(ctx, x, y, r) {
  const pg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(0.55, '#f9ebd2');
  pg.addColorStop(1, '#b88e4a');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function drawRubyGem(ctx, x, y, rx, ry) {
  const rg = ctx.createRadialGradient(x - rx * 0.25, y - ry * 0.25, 1, x, y, Math.max(rx, ry));
  rg.addColorStop(0, '#ff7092');
  rg.addColorStop(0.45, '#be0e34');
  rg.addColorStop(1, '#480211');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoyalCrown(ctx, cx, cy, scale, goldGrad) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft warm golden glow behind the openwork tiara
  const aura = ctx.createRadialGradient(0, -10, 4, 0, -10, 76);
  aura.addColorStop(0, 'rgba(255, 228, 166, 0.24)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = goldGrad;
  ctx.fillStyle = goldGrad;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Delicate Parisian openwork filigree tiara (zero heavy red blob)
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-42, 13);
  ctx.quadraticCurveTo(-46, -6, -42, -16);
  ctx.quadraticCurveTo(-30, -4, -22, 11);
  ctx.quadraticCurveTo(-18, -16, -21, -26);
  ctx.quadraticCurveTo(-10, -8, 0, -38);
  ctx.quadraticCurveTo(10, -8, 21, -26);
  ctx.quadraticCurveTo(18, -16, 22, 11);
  ctx.quadraticCurveTo(30, -4, 42, -16);
  ctx.quadraticCurveTo(46, -6, 42, 13);
  ctx.stroke();

  // Slender inner lattice scrolls
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-32, 12);
  ctx.quadraticCurveTo(-21, -6, -10, 12);
  ctx.quadraticCurveTo(0, -16, 10, 12);
  ctx.quadraticCurveTo(21, -6, 32, 12);
  ctx.stroke();

  // Fine slender gold circlet base
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-44, 14);
  ctx.quadraticCurveTo(0, 20, 44, 14);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-45, 20);
  ctx.quadraticCurveTo(0, 26, 45, 20);
  ctx.stroke();

  // Graduated luminous pearl tips
  [
    [-42, -18, 2.8],
    [-21, -28, 3.3],
    [0, -41, 4.6],
    [21, -28, 3.3],
    [42, -18, 2.8],
  ].forEach(([px, py, r]) => drawPearl(ctx, px, py, r));

  // Subtle ruby accent in the center of the circlet
  drawRubyGem(ctx, 0, 18.5, 3.8, 3.0);

  ctx.restore();
}

function drawCrimsonWaxSeal(ctx, cx, cy, r, goldGrad) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;

  const waxGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.28, r * 0.1, 0, 0, r);
  waxGrad.addColorStop(0, '#a61433');
  waxGrad.addColorStop(0.55, '#6a081e');
  waxGrad.addColorStop(1, '#2f020b');
  ctx.fillStyle = waxGrad;

  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const wobble = 1 + Math.sin(a * 5) * 0.035 + Math.cos(a * 3) * 0.024;
    const px = Math.cos(a) * r * wobble;
    const py = Math.sin(a) * r * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.strokeStyle = 'rgba(242, 206, 138, 0.72)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = goldGrad;
  ctx.font = '400 50px "Great Vibes", "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('S', -2, 3);

  ctx.restore();
}

function renderKeepsakeCardCanvas(card, maskImg) {
  const W = 1754;
  const H = 1240;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Deep Crimson-Velvet & Obsidian Backdrop
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.34, 70, W * 0.5, H * 0.5, W * 0.72);
  bg.addColorStop(0, '#4f0c20');
  bg.addColorStop(0.46, '#26050f');
  bg.addColorStop(0.84, '#120207');
  bg.addColorStop(1, '#080103');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. V for Vendetta Mask Clearly Visible Atmospheric Watermark in the Background
  if (maskImg) {
    const maskCanvas = document.createElement('canvas');
    const mw = 920;
    const mh = Math.round(mw * (maskImg.height / maskImg.width));
    maskCanvas.width = mw;
    maskCanvas.height = mh;
    const mCtx = maskCanvas.getContext('2d');

    mCtx.drawImage(maskImg, 0, 0, mw, mh);

    // Subtle warm rose-gold tint & soft radial fade into the crimson background
    mCtx.globalCompositeOperation = 'source-atop';
    const tintGrad = mCtx.createLinearGradient(0, 0, 0, mh);
    tintGrad.addColorStop(0, 'rgba(242, 206, 148, 0.22)');
    tintGrad.addColorStop(0.55, 'rgba(186, 56, 86, 0.18)');
    tintGrad.addColorStop(1, 'rgba(40, 6, 14, 0.35)');
    mCtx.fillStyle = tintGrad;
    mCtx.fillRect(0, 0, mw, mh);

    mCtx.globalCompositeOperation = 'destination-in';
    const fadeMask = mCtx.createRadialGradient(mw * 0.5, mh * 0.48, mw * 0.18, mw * 0.5, mh * 0.5, mw * 0.49);
    fadeMask.addColorStop(0, 'rgba(255, 255, 255, 1)');
    fadeMask.addColorStop(0.68, 'rgba(255, 255, 255, 0.68)');
    fadeMask.addColorStop(1, 'rgba(255, 255, 255, 0)');
    mCtx.fillStyle = fadeMask;
    mCtx.fillRect(0, 0, mw, mh);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.42;
    ctx.drawImage(maskCanvas, (W - mw) * 0.5, (H - mh) * 0.5 + 16);
    ctx.restore();
  }

  // Light radial scrim so text stays readable while keeping the Vendetta mask clearly visible
  const centerScrim = ctx.createRadialGradient(W * 0.5, H * 0.52, 120, W * 0.5, H * 0.52, 660);
  centerScrim.addColorStop(0, 'rgba(18, 3, 8, 0.24)');
  centerScrim.addColorStop(0.68, 'rgba(14, 2, 6, 0.12)');
  centerScrim.addColorStop(1, 'rgba(10, 2, 5, 0)');
  ctx.fillStyle = centerScrim;
  ctx.fillRect(96, 96, W - 192, H - 192);

  // Ambient golden stardust glints
  for (let i = 0; i < 110; i++) {
    const sx = ((Math.sin(i * 19.7) * 0.5 + 0.5) * 0.92 + 0.04) * W;
    const sy = ((Math.cos(i * 31.3) * 0.5 + 0.5) * 0.92 + 0.04) * H;
    const sr = i % 5 === 0 ? 2.8 : 1.4;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 232, 178, 0.42)' : 'rgba(227, 194, 122, 0.24)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Metallic gold gradient
  const goldGrad = ctx.createLinearGradient(100, 80, W - 100, H - 80);
  goldGrad.addColorStop(0, '#cfa052');
  goldGrad.addColorStop(0.32, '#f9e3a8');
  goldGrad.addColorStop(0.65, '#d4a44e');
  goldGrad.addColorStop(1, '#fae5ad');

  // 3. Multi-layered Aristocratic Double Gold Border + Rounded Smoked Inner Frame
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  ctx.strokeStyle = 'rgba(240, 206, 144, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  drawRoundedRectPath(ctx, 98, 98, W - 196, H - 196, 16);
  ctx.fillStyle = 'rgba(18, 3, 8, 0.28)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(227, 194, 122, 0.34)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  drawCornerFlourish(ctx, 74, 74, 1, 1, goldGrad);
  drawCornerFlourish(ctx, W - 74, 74, -1, 1, goldGrad);
  drawCornerFlourish(ctx, 74, H - 74, 1, -1, goldGrad);
  drawCornerFlourish(ctx, W - 74, H - 74, -1, -1, goldGrad);

  // 4. Ornate Filigree Crown Header
  ctx.strokeStyle = 'rgba(235, 196, 122, 0.58)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 350, 174);
  ctx.lineTo(W * 0.5 - 105, 174);
  ctx.moveTo(W * 0.5 + 105, 174);
  ctx.lineTo(W * 0.5 + 350, 174);
  ctx.stroke();

  drawRoyalCrown(ctx, W * 0.5, 174, 1.12, goldGrad);

  // 5. Calligraphy Title & Warm Friendship Subtitle (without kicker text)
  ctx.textAlign = 'center';
  const titleGrad = ctx.createLinearGradient(W * 0.25, 240, W * 0.75, 310);
  titleGrad.addColorStop(0, '#deb467');
  titleGrad.addColorStop(0.5, '#fff4d2');
  titleGrad.addColorStop(1, '#dfb264');
  ctx.fillStyle = titleGrad;
  ctx.font = '400 90px "Great Vibes", "Cormorant Garamond", Georgia, serif';
  ctx.fillText(card.title, W * 0.5, 308);

  ctx.fillStyle = 'rgba(248, 234, 210, 0.94)';
  ctx.font = 'italic 400 33px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(card.subtitle, W * 0.5, 366);

  // Diamond divider under header
  ctx.strokeStyle = 'rgba(227, 194, 122, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 260, 404);
  ctx.lineTo(W * 0.5 - 16, 404);
  ctx.moveTo(W * 0.5 + 16, 404);
  ctx.lineTo(W * 0.5 + 260, 404);
  ctx.stroke();

  ctx.fillStyle = '#f0ca80';
  ctx.beginPath();
  ctx.moveTo(W * 0.5, 396);
  ctx.lineTo(W * 0.5 + 8, 404);
  ctx.lineTo(W * 0.5, 412);
  ctx.lineTo(W * 0.5 - 8, 404);
  ctx.closePath();
  ctx.fill();

  // 6. Warm Friendship & Birthday Congratulations Paragraphs (balanced & centered cleanly)
  ctx.font = 'italic 400 35px "Cormorant Garamond", Georgia, serif';
  const maxTextWidth = 1280;
  const lineHeight = 49;
  let yCursor = 514;

  card.paragraphs.forEach((para, idx) => {
    ctx.fillStyle = idx === 2 ? '#fbe6ba' : '#faf1e4';
    const wrapped = wrapLines(ctx, para, maxTextWidth);
    wrapped.forEach((line) => {
      ctx.fillText(line, W * 0.5, yCursor);
      yCursor += lineHeight;
    });
    yCursor += 30;
  });

  // 7. Footer Rule, Crimson Wax Seal 'S', Signature & Date 16
  const footerRuleY = 946;
  ctx.strokeStyle = 'rgba(227, 194, 122, 0.36)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(220, footerRuleY);
  ctx.lineTo(W - 220, footerRuleY);
  ctx.stroke();

  drawCrimsonWaxSeal(ctx, W * 0.5, 1038, 48, goldGrad);

  ctx.fillStyle = '#f6dc9b';
  ctx.font = '400 42px "Great Vibes", "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(card.signature, 160, 1044, 600);

  ctx.fillStyle = 'rgba(244, 218, 168, 0.9)';
  ctx.font = 'italic 400 29px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(card.dateLabel, W - 160, 1044, 420);

  return canvas.toDataURL('image/png', 1.0);
}

export async function downloadKeepsakePdf(lang) {
  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;
  try {
    const [, maskImg] = await Promise.all([
      document.fonts?.ready || Promise.resolve(),
      loadImage(vendettaMaskUrl),
    ]);
    const { jsPDF } = await import('jspdf');
    const cardDataUrl = renderKeepsakeCardCanvas(t.pdfCard, maskImg);
    const doc = new jsPDF({ orientation: 'l', unit: 'mm', format: 'a5' });
    doc.addImage(cardDataUrl, 'PNG', 0, 0, 210, 148, undefined, 'FAST');
    doc.save('Sary-Aristocrate.pdf');
  } catch {
    window.alert(t.pdfError);
  }
}
