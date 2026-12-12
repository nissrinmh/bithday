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

  // Symmetrical Louis-XIV / Royal Court corner crest (double mitered frame + radiating fan)
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(0, 0);
  ctx.lineTo(74, 0);
  ctx.stroke();

  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(9, 64);
  ctx.lineTo(9, 9);
  ctx.lineTo(64, 9);
  ctx.stroke();

  // Quarter-circle concentric fan arcs bridging the corner cleanly
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 0.5);
  ctx.stroke();

  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0.08, Math.PI * 0.5 - 0.08);
  ctx.stroke();

  // Five crisp radiating golden fleur-de-lis petals inside the fan (45° symmetry)
  [0.18, 0.48, 0.785, 1.09, 1.39].forEach((ang, idx) => {
    const isCenter = idx === 2;
    const len = isCenter ? 32 : idx % 2 === 1 ? 26 : 21;
    const wid = isCenter ? 4.8 : 3.4;
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.quadraticCurveTo(10 + len * 0.55, wid, 10 + len, 0);
    ctx.quadraticCurveTo(10 + len * 0.55, -wid, 10, 0);
    ctx.fill();
    ctx.restore();
  });

  // Clean pearl cabochon at corner pivot + delicate diamond endpoints
  drawPearl(ctx, 9, 9, 4.4);
  [
    [76, 0],
    [0, 76],
  ].forEach(([dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(dx, dy - 4);
    ctx.lineTo(dx + 4, dy);
    ctx.lineTo(dx, dy + 4);
    ctx.lineTo(dx - 4, dy);
    ctx.closePath();
    ctx.fill();
  });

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

  // Soft warm golden backlight aura behind the diadem
  const aura = ctx.createRadialGradient(0, -10, 6, 0, -10, 88);
  aura.addColorStop(0, 'rgba(255, 222, 152, 0.28)');
  aura.addColorStop(0.6, 'rgba(180, 32, 68, 0.12)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, 88, 0, Math.PI * 2);
  ctx.fill();

  // Subtle crimson velvet cushion peeking behind the filigree arches
  const velGrad = ctx.createRadialGradient(0, 2, 4, 0, 8, 44);
  velGrad.addColorStop(0, '#8d112d');
  velGrad.addColorStop(1, '#30020d');
  ctx.fillStyle = velGrad;
  ctx.beginPath();
  ctx.ellipse(0, 10, 34, 22, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Ornate gothic openwork filigree arches & fleur-de-lis spires
  ctx.strokeStyle = goldGrad;
  ctx.fillStyle = goldGrad;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Inner delicate trefoil lace arches
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-42, 14);
  ctx.quadraticCurveTo(-28, -14, -14, 10);
  ctx.quadraticCurveTo(0, -28, 14, 10);
  ctx.quadraticCurveTo(28, -14, 42, 14);
  ctx.stroke();

  // Outer sculpted crown silhouette & arched ribs
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-46, 15);
  ctx.bezierCurveTo(-54, -8, -58, -18, -56, -24);
  ctx.bezierCurveTo(-42, -16, -34, -2, -28, 7);
  ctx.bezierCurveTo(-30, -14, -29, -24, -27, -31);
  ctx.bezierCurveTo(-18, -16, -12, -2, -9, 6);
  ctx.bezierCurveTo(-9, -20, -4, -36, 0, -46);
  ctx.bezierCurveTo(4, -36, 9, -20, 9, 6);
  ctx.bezierCurveTo(12, -2, 18, -16, 27, -31);
  ctx.bezierCurveTo(29, -24, 30, -14, 28, 7);
  ctx.bezierCurveTo(34, -2, 42, -16, 56, -24);
  ctx.bezierCurveTo(58, -18, 54, -8, 46, 15);
  ctx.stroke();

  // Central fleur-de-lis filigree petals
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -42);
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(-11, -30, -10, -20);
  ctx.moveTo(0, -22);
  ctx.quadraticCurveTo(11, -30, 10, -20);
  ctx.stroke();

  // Sculpted double-rimmed royal diadem band
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.moveTo(-48, 14);
  ctx.quadraticCurveTo(0, 21, 48, 14);
  ctx.lineTo(50, 26);
  ctx.quadraticCurveTo(0, 33, -50, 26);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(84, 48, 12, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Luminous pearl finials atop spires + beaded band pearls
  [
    [-56, -26, 3.8],
    [-27, -34, 4.4],
    [0, -50, 6.0],
    [27, -34, 4.4],
    [56, -26, 3.8],
  ].forEach(([px, py, r]) => drawPearl(ctx, px, py, r));

  for (let b = -38; b <= 38; b += 9.5) {
    const curveY = 17.5 + (1 - (b / 48) ** 2) * 3.5;
    drawPearl(ctx, b, curveY, 2.1);
  }

  // Faceted crimson rubies in bezel settings along band & central fleur-de-lis
  drawRubyGem(ctx, 0, -20, 4.6, 6.2);
  drawRubyGem(ctx, 0, 23, 5.2, 4.0);
  drawRubyGem(ctx, -24, 21.5, 4.0, 3.2);
  drawRubyGem(ctx, 24, 21.5, 4.0, 3.2);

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

  // 5. Kicker, Calligraphy Title & Warm Friendship Subtitle
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(244, 216, 158, 0.85)';
  ctx.font = '500 18px "Inter", Arial, sans-serif';
  ctx.fillText(card.kicker, W * 0.5, 248);

  const titleGrad = ctx.createLinearGradient(W * 0.25, 270, W * 0.75, 340);
  titleGrad.addColorStop(0, '#deb467');
  titleGrad.addColorStop(0.5, '#fff4d2');
  titleGrad.addColorStop(1, '#dfb264');
  ctx.fillStyle = titleGrad;
  ctx.font = '400 88px "Great Vibes", "Cormorant Garamond", Georgia, serif';
  ctx.fillText(card.title, W * 0.5, 338);

  ctx.fillStyle = 'rgba(248, 234, 210, 0.94)';
  ctx.font = 'italic 400 33px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(card.subtitle, W * 0.5, 392);

  // Diamond divider under header
  ctx.strokeStyle = 'rgba(227, 194, 122, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(W * 0.5 - 260, 428);
  ctx.lineTo(W * 0.5 - 16, 428);
  ctx.moveTo(W * 0.5 + 16, 428);
  ctx.lineTo(W * 0.5 + 260, 428);
  ctx.stroke();

  ctx.fillStyle = '#f0ca80';
  ctx.beginPath();
  ctx.moveTo(W * 0.5, 420);
  ctx.lineTo(W * 0.5 + 8, 428);
  ctx.lineTo(W * 0.5, 436);
  ctx.lineTo(W * 0.5 - 8, 428);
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
