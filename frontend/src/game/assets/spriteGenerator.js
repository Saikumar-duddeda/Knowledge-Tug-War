/**
 * Procedural high-DPI Canvas sprite sheet and arena texture generator.
 * Replaceable with external PNG sprite sheets by changing only texture registration keys.
 */

const AVATARS = ['astro', 'robo', 'dino', 'ninja'];
const TEAMS = ['blue', 'red'];

function drawCharacterFrame(ctx, xOffset, avatar, team, frameIndex) {
  const isBlue = team === 'blue';
  const primary = isBlue ? '#2563EB' : '#DC2626';
  const primaryDark = isBlue ? '#1D4ED8' : '#991B1B';
  const accent = isBlue ? '#93C5FD' : '#FCA5A5';

  // Frame poses: 0,1 = idle; 2,3,4 = pulling lean; 5 = celebrate jump
  let leanAngle = 0;
  let bobY = 0;
  let armRaise = 0;
  let stride = 0;

  if (frameIndex === 1) {
    bobY = -2;
  } else if (frameIndex === 2) {
    leanAngle = -0.14;
    bobY = 2;
    stride = 4;
  } else if (frameIndex === 3) {
    leanAngle = -0.24;
    bobY = 4;
    stride = 7;
  } else if (frameIndex === 4) {
    leanAngle = -0.18;
    bobY = 2;
    stride = 5;
  } else if (frameIndex === 5) {
    bobY = -8;
    armRaise = -22;
  }

  ctx.save();
  ctx.translate(xOffset + 48, 86 + bobY);
  ctx.rotate(leanAngle);

  // Legs
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(-10 - stride, -2);
  ctx.moveTo(8, -22);
  ctx.lineTo(10 + stride, -2);
  ctx.stroke();

  // Shoes
  ctx.fillStyle = primaryDark;
  ctx.beginPath();
  ctx.ellipse(-10 - stride, -1, 7, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(10 + stride, -1, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torso jersey
  ctx.fillStyle = primary;
  ctx.strokeStyle = primaryDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-15, -48, 30, 28, 9);
  ctx.fill();
  ctx.stroke();

  // Jersey stripe
  ctx.fillStyle = accent;
  ctx.fillRect(-13, -37, 26, 5);

  // Arms (facing right by default; sprite flips horizontally for Red team)
  ctx.strokeStyle = '#FDBA74';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(18, -34 + armRaise);
  ctx.moveTo(6, -40);
  ctx.lineTo(22, -32 + armRaise);
  ctx.stroke();

  // Gloves
  ctx.fillStyle = primaryDark;
  ctx.beginPath();
  ctx.arc(19, -34 + armRaise, 4.5, 0, Math.PI * 2);
  ctx.arc(23, -32 + armRaise, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Head by avatar archetype
  if (avatar === 'astro') {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = primaryDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -64, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(-9, -71, 21, 12, 6);
    ctx.fill();

    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, -65, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -65, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = primaryDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.lineTo(0, -86);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -87, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatar === 'robo') {
    ctx.fillStyle = accent;
    ctx.strokeStyle = primaryDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-15, -79, 30, 26, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(-10, -73, 22, 9, 3);
    ctx.fill();

    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(-3, -68.5, 2.5, 0, Math.PI * 2);
    ctx.arc(6, -68.5, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = primaryDark;
    ctx.beginPath();
    ctx.moveTo(0, -79);
    ctx.lineTo(0, -86);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(0, -87, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (avatar === 'dino') {
    ctx.fillStyle = '#10B981';
    ctx.strokeStyle = '#065F46';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-14, -79, 31, 26, 10);
    ctx.fill();
    ctx.stroke();

    // Back spikes
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(-14, -75);
    ctx.lineTo(-20, -71);
    ctx.lineTo(-14, -66);
    ctx.moveTo(-14, -64);
    ctx.lineTo(-20, -60);
    ctx.lineTo(-14, -55);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(6, -69, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(7.5, -69, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ninja
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = primaryDark;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -64, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = primary;
    ctx.fillRect(-15, -72, 30, 6);

    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.roundRect(-8, -68, 20, 8, 4);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-1, -64, 2, 0, Math.PI * 2);
    ctx.arc(7, -64, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function getCharacterTextureKey(avatar, team) {
  const safeAvatar = AVATARS.includes(avatar) ? avatar : 'astro';
  const safeTeam = TEAMS.includes(team) ? team : 'blue';
  return `char-${safeAvatar}-${safeTeam}`;
}

export function ensureCharacterTexture(scene, avatar, team) {
  const safeAvatar = AVATARS.includes(avatar) ? avatar : 'astro';
  const safeTeam = TEAMS.includes(team) ? team : 'blue';
  const key = getCharacterTextureKey(safeAvatar, safeTeam);
  if (scene.textures.exists(key)) return key;

  const frameWidth = 96;
  const frameHeight = 96;
  const frameCount = 6;

  const canvasTex = scene.textures.createCanvas(key, frameWidth * frameCount, frameHeight);
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, frameWidth * frameCount, frameHeight);

  for (let f = 0; f < frameCount; f += 1) {
    drawCharacterFrame(ctx, f * frameWidth, safeAvatar, safeTeam, f);
  }
  canvasTex.refresh();

  for (let f = 0; f < frameCount; f += 1) {
    canvasTex.add(f, 0, f * frameWidth, 0, frameWidth, frameHeight);
  }
  return key;
}

export function registerGameTextures(scene, characterPairs) {
  const pairs =
    Array.isArray(characterPairs) && characterPairs.length > 0
      ? characterPairs
      : AVATARS.flatMap((avatar) => TEAMS.map((team) => ({ avatar, team })));

  for (const { avatar, team } of pairs) {
    ensureCharacterTexture(scene, avatar, team);
  }

  if (!scene.textures.exists('rope-segment')) {
    const ropeTex = scene.textures.createCanvas('rope-segment', 48, 16);
    const rctx = ropeTex.getContext();
    rctx.fillStyle = '#92400E';
    rctx.fillRect(0, 3, 48, 10);
    rctx.fillStyle = '#D97706';
    for (let x = -8; x < 56; x += 12) {
      rctx.beginPath();
      rctx.moveTo(x, 3);
      rctx.lineTo(x + 7, 3);
      rctx.lineTo(x + 12, 13);
      rctx.lineTo(x + 5, 13);
      rctx.closePath();
      rctx.fill();
    }
    rctx.strokeStyle = '#78350F';
    rctx.lineWidth = 1.5;
    rctx.strokeRect(0, 3, 48, 10);
    ropeTex.refresh();
  }

  if (!scene.textures.exists('dust-puff')) {
    const dustTex = scene.textures.createCanvas('dust-puff', 16, 16);
    const dctx = dustTex.getContext();
    dctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    dctx.beginPath();
    dctx.arc(8, 8, 6, 0, Math.PI * 2);
    dctx.fill();
    dustTex.refresh();
  }
}
