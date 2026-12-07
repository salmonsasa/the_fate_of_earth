import { SdgCode } from '../data/tarotData';

export interface BossStickerDef {
  id: string;
  sdg: SdgCode;
  bossName: string;
  caption: string;
  scenarioTag: string;
  pose: 'thanks' | 'sorry' | 'cheer' | 'busy' | 'ok';
  accentColor: string;
  bgTint: string;
}

export const BOSS_STICKER_DEFS: BossStickerDef[] = [
  // SDG 7: 過載與黑煙魔君 (5款)
  {
    id: 'sdg7-thanks',
    sdg: 'SDG7',
    bossName: '過載與黑煙魔君',
    caption: '謝謝！',
    scenarioTag: '感謝暖心',
    pose: 'thanks',
    accentColor: '#ffb733',
    bgTint: '#fff3d6',
  },
  {
    id: 'sdg7-sorry',
    sdg: 'SDG7',
    bossName: '過載與黑煙魔君',
    caption: '對不起...',
    scenarioTag: '冒煙道歉',
    pose: 'sorry',
    accentColor: '#e07b39',
    bgTint: '#ffe8d6',
  },
  {
    id: 'sdg7-cheer',
    sdg: 'SDG7',
    bossName: '過載與黑煙魔君',
    caption: '電力滿滿！',
    scenarioTag: '元氣打氣',
    pose: 'cheer',
    accentColor: '#ff9d1c',
    bgTint: '#fff0cc',
  },
  {
    id: 'sdg7-busy',
    sdg: 'SDG7',
    bossName: '過載與黑煙魔君',
    caption: '過載中...',
    scenarioTag: '忙碌燒腦',
    pose: 'busy',
    accentColor: '#d96b27',
    bgTint: '#ffe3d1',
  },
  {
    id: 'sdg7-ok',
    sdg: 'SDG7',
    bossName: '過載與黑煙魔君',
    caption: '沒問題！',
    scenarioTag: '爽快答應',
    pose: 'ok',
    accentColor: '#f5b82e',
    bgTint: '#fff5d4',
  },

  // SDG 13: 極端天災魔君 (5款)
  {
    id: 'sdg13-thanks',
    sdg: 'SDG13',
    bossName: '極端天災魔君',
    caption: '謝謝你！',
    scenarioTag: '誠摯道謝',
    pose: 'thanks',
    accentColor: '#ff6f3c',
    bgTint: '#ffeae0',
  },
  {
    id: 'sdg13-sorry',
    sdg: 'SDG13',
    bossName: '極端天災魔君',
    caption: '對不起！',
    scenarioTag: '深刻道歉',
    pose: 'sorry',
    accentColor: '#3ea8e6',
    bgTint: '#dff3ff',
  },
  {
    id: 'sdg13-cheer',
    sdg: 'SDG13',
    bossName: '極端天災魔君',
    caption: '辛苦了～',
    scenarioTag: '溫暖慰問',
    pose: 'cheer',
    accentColor: '#48b89f',
    bgTint: '#defaf2',
  },
  {
    id: 'sdg13-ok',
    sdg: 'SDG13',
    bossName: '極端天災魔君',
    caption: '收到！',
    scenarioTag: '確認回覆',
    pose: 'ok',
    accentColor: '#f7b731',
    bgTint: '#fff4d4',
  },
  {
    id: 'sdg13-busy',
    sdg: 'SDG13',
    bossName: '極端天災魔君',
    caption: '冷靜一下',
    scenarioTag: '降溫提醒',
    pose: 'busy',
    accentColor: '#4bb8e8',
    bgTint: '#e3f5ff',
  },

  // SDG 14: 潮汐與珊瑚女神 (5款)
  {
    id: 'sdg14-thanks',
    sdg: 'SDG14',
    bossName: '潮汐與珊瑚女神',
    caption: '謝謝～',
    scenarioTag: '溫柔道謝',
    pose: 'thanks',
    accentColor: '#2ec4d6',
    bgTint: '#dcfaff',
  },
  {
    id: 'sdg14-sorry',
    sdg: 'SDG14',
    bossName: '潮汐與珊瑚女神',
    caption: '對不起...',
    scenarioTag: '淚眼道歉',
    pose: 'sorry',
    accentColor: '#4f9be8',
    bgTint: '#e3f0ff',
  },
  {
    id: 'sdg14-busy',
    sdg: 'SDG14',
    bossName: '潮汐與珊瑚女神',
    caption: '拜託了！',
    scenarioTag: '撒嬌請求',
    pose: 'busy',
    accentColor: '#ff7a7a',
    bgTint: '#ffe8e8',
  },
  {
    id: 'sdg14-cheer',
    sdg: 'SDG14',
    bossName: '潮汐與珊瑚女神',
    caption: '太棒了！',
    scenarioTag: '歡呼喝采',
    pose: 'cheer',
    accentColor: '#1fb8cc',
    bgTint: '#d8f9fc',
  },
  {
    id: 'sdg14-ok',
    sdg: 'SDG14',
    bossName: '潮汐與珊瑚女神',
    caption: '晚安囉',
    scenarioTag: '睡前問候',
    pose: 'ok',
    accentColor: '#6688e0',
    bgTint: '#e6ebff',
  },

  // SDG 15: 林野與大地女神 (5款)
  {
    id: 'sdg15-thanks',
    sdg: 'SDG15',
    bossName: '林野與大地女神',
    caption: '非常感謝！',
    scenarioTag: '花開致謝',
    pose: 'thanks',
    accentColor: '#58b354',
    bgTint: '#e3f7df',
  },
  {
    id: 'sdg15-sorry',
    sdg: 'SDG15',
    bossName: '林野與大地女神',
    caption: '真對不起...',
    scenarioTag: '羞怯道歉',
    pose: 'sorry',
    accentColor: '#8d7355',
    bgTint: '#f5ede2',
  },
  {
    id: 'sdg15-cheer',
    sdg: 'SDG15',
    bossName: '林野與大地女神',
    caption: '早安！',
    scenarioTag: '元氣早安',
    pose: 'cheer',
    accentColor: '#76b83e',
    bgTint: '#ebf7db',
  },
  {
    id: 'sdg15-ok',
    sdg: 'SDG15',
    bossName: '林野與大地女神',
    caption: '一起加油！',
    scenarioTag: '森之應援',
    pose: 'ok',
    accentColor: '#3aa36c',
    bgTint: '#dcf7e8',
  },
  {
    id: 'sdg15-busy',
    sdg: 'SDG15',
    bossName: '林野與大地女神',
    caption: '讚啦！',
    scenarioTag: '認同比讚',
    pose: 'busy',
    accentColor: '#e8a832',
    bgTint: '#fff3d6',
  },
];

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#3d1e1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size * 0.85, -size * 0.2, -size * 0.65, -size * 0.9, 0, -size * 0.35);
  ctx.bezierCurveTo(size * 0.65, -size * 0.9, size * 0.85, -size * 0.2, 0, size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSweatDrop(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#89dcff';
  ctx.strokeStyle = '#1e4a66';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.quadraticCurveTo(13, 4, 0, 16);
  ctx.quadraticCurveTo(-13, 4, 0, -16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-3, 5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petalColor: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = petalColor;
  ctx.strokeStyle = '#47311a';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#ffe57f';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawChibiEyesAndMouth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  pose: BossStickerDef['pose'],
  eyeColor: string,
  eyeColorRight?: string
) {
  const leftColor = eyeColor;
  const rightColor = eyeColorRight ?? eyeColor;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pose === 'thanks') {
    // Happy curved ^_^ eyes
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 5;
    [-22, 22].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(cx + ox, cy + 4, 10, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });
    // Rosy blush
    ctx.fillStyle = 'rgba(255, 118, 130, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx - 32, cy + 12, 9, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 32, cy + 12, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Big cheerful smile
    ctx.fillStyle = '#e06363';
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 10, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'sorry') {
    // Sad puppy / >< or teary eyes
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 4);
    ctx.lineTo(cx - 15, cy + 2);
    ctx.lineTo(cx - 30, cy + 8);
    ctx.moveTo(cx + 30, cy - 4);
    ctx.lineTo(cx + 15, cy + 2);
    ctx.lineTo(cx + 30, cy + 8);
    ctx.stroke();
    // Wavy apologetic mouth
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 22);
    ctx.quadraticCurveTo(cx - 4, cy + 16, cx, cy + 22);
    ctx.quadraticCurveTo(cx + 4, cy + 26, cx + 12, cy + 20);
    ctx.stroke();
  } else if (pose === 'busy') {
    // Expressive eyes depending on boss
    ctx.fillStyle = leftColor;
    ctx.beginPath();
    ctx.arc(cx - 22, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rightColor;
    ctx.beginPath();
    ctx.arc(cx + 22, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 24, cy - 3, 3, 0, Math.PI * 2);
    ctx.arc(cx + 20, cy - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    // Small expressive 'o' or wink mouth
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, cy + 20, 5.5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Sparkling determined/cheerful eyes
    ctx.fillStyle = leftColor;
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx - 22, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = rightColor;
    ctx.beginPath();
    ctx.arc(cx + 22, cy, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 25, cy - 3, 3.5, 0, Math.PI * 2);
    ctx.arc(cx + 19, cy - 3, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Confident grin
    ctx.strokeStyle = '#241a15';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(cx, cy + 16, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChibiSdg7Boss(ctx: CanvasRenderingContext2D, pose: BossStickerDef['pose']) {
  const cx = 256;
  const cy = 225;
  const tilt = pose === 'sorry' ? 0.09 : pose === 'cheer' ? -0.05 : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  // Back rust oil barrel + broken wind turbine blades
  ctx.fillStyle = '#994822';
  ctx.strokeStyle = '#241814';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(45, -28, 42, 72, 10);
  ctx.fill();
  ctx.stroke();

  // Turbine blades on left & right shoulders
  ctx.fillStyle = '#e8edf2';
  ctx.beginPath();
  ctx.ellipse(-74, -22, 12, 46, -0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(74, -18, 12, 44, 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Heavy coal furnace torso
  ctx.fillStyle = '#31303a';
  ctx.beginPath();
  ctx.roundRect(-64, 8, 128, 110, 26);
  ctx.fill();
  ctx.stroke();

  // Solar chest core
  ctx.fillStyle = '#d4a348';
  ctx.beginPath();
  ctx.arc(0, 62, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pose === 'busy' ? '#ff7043' : '#ffd54f';
  ctx.beginPath();
  ctx.arc(0, 62, 22, 0, Math.PI * 2);
  ctx.fill();

  // Arms based on pose
  ctx.fillStyle = '#3b3946';
  if (pose === 'cheer') {
    ctx.beginPath();
    ctx.roundRect(-92, -30, 30, 60, 14);
    ctx.roundRect(62, -30, 30, 60, 14);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'sorry') {
    ctx.beginPath();
    ctx.roundRect(-84, 34, 28, 52, 14);
    ctx.roundRect(56, 34, 28, 52, 14);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'ok') {
    ctx.beginPath();
    ctx.roundRect(-86, 26, 28, 54, 14);
    ctx.fill();
    ctx.stroke();
    // Raised thumbs-up fist
    ctx.fillStyle = '#d4a348';
    ctx.beginPath();
    ctx.roundRect(62, -16, 34, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(70, -36, 14, 24, 7);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(-86, 18, 28, 56, 14);
    ctx.roundRect(58, 18, 28, 56, 14);
    ctx.fill();
    ctx.stroke();
  }

  // Head + Top-hat chimney
  ctx.fillStyle = '#383642';
  ctx.beginPath();
  ctx.roundRect(-52, -76, 104, 88, 28);
  ctx.fill();
  ctx.stroke();

  // Faceplate
  ctx.fillStyle = '#524f5e';
  ctx.beginPath();
  ctx.roundRect(-40, -56, 80, 56, 18);
  ctx.fill();

  // Chimney top hat
  ctx.fillStyle = '#282630';
  ctx.beginPath();
  ctx.roundRect(-34, -124, 68, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d4a348';
  ctx.beginPath();
  ctx.roundRect(-58, -82, 116, 14, 7);
  ctx.fill();
  ctx.stroke();

  // Smoke puffs
  const smokeColor = pose === 'sorry' || pose === 'busy' ? '#8c8b96' : '#d5d8e0';
  ctx.fillStyle = smokeColor;
  [
    [-12, -142, 16],
    [12, -156, 20],
    [28, -172, 14],
  ].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Face expressions
  if (pose === 'busy') {
    // Spiral dizzy eyes
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 4;
    [-20, 20].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, -30, 10, 0, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, -30, 4, 0, Math.PI * 1.7);
      ctx.stroke();
    });
    ctx.strokeStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(12, -12);
    ctx.stroke();
  } else {
    drawChibiEyesAndMouth(ctx, 0, -32, pose, '#ffcc4d');
  }

  // Sun staff for cheer / thanks
  if (pose === 'thanks') {
    drawHeart(ctx, -78, -58, 22, '#ff6b81');
    drawStar(ctx, 82, -55, 16, 7, '#ffd54f');
  } else if (pose === 'sorry') {
    drawSweatDrop(ctx, 64, -55, 1.1);
  } else if (pose === 'cheer') {
    drawStar(ctx, -85, -62, 18, 8, '#ffd54f');
    drawStar(ctx, 88, -60, 16, 7, '#ff9f43');
  } else if (pose === 'ok') {
    drawStar(ctx, 88, -58, 16, 7, '#ffd54f');
  }

  ctx.restore();
}

function drawChibiSdg13Boss(ctx: CanvasRenderingContext2D, pose: BossStickerDef['pose']) {
  const cx = 256;
  const cy = 228;

  ctx.save();
  ctx.translate(cx, cy);
  if (pose === 'sorry') ctx.translate(0, 14);

  ctx.strokeStyle = '#241814';
  ctx.lineWidth = 5;

  // Storm cloud shoulder right & magma spikes left
  ctx.fillStyle = '#9ac8e6';
  [
    [58, 12, 24],
    [80, -4, 20],
    [76, 28, 18],
  ].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#ff6b2b';
  [
    [-68, 2, -0.7],
    [-76, 30, -1.0],
  ].forEach(([x, y, rot]) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(14, 14);
    ctx.lineTo(-14, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Split Robe Body (Left Lava / Right Ice)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-58, 10, 116, 104, 24);
  ctx.clip();
  ctx.fillStyle = '#40211c';
  ctx.fillRect(-60, 10, 60, 108);
  ctx.fillStyle = '#73d3f7';
  ctx.fillRect(0, 10, 60, 108);
  // Magma vein
  ctx.strokeStyle = '#ff6224';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-40, 28);
  ctx.lineTo(-18, 56);
  ctx.lineTo(-36, 94);
  ctx.stroke();
  ctx.restore();
  // Outline torso
  ctx.strokeStyle = '#241814';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-58, 10, 116, 104, 24);
  ctx.stroke();

  // Split Head
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -34, 52, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#52261e';
  ctx.fillRect(-55, -90, 55, 110);
  ctx.fillStyle = '#9ae6ff';
  ctx.fillRect(0, -90, 55, 110);
  ctx.restore();
  ctx.strokeStyle = '#241814';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -34, 52, 0, Math.PI * 2);
  ctx.stroke();

  // Weathervane Crown
  ctx.strokeStyle = '#a87038';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -86);
  ctx.lineTo(0, -124);
  ctx.moveTo(-28, -108);
  ctx.lineTo(28, -108);
  ctx.stroke();
  ctx.fillStyle = '#d4a348';
  ctx.strokeStyle = '#241814';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -124);
  ctx.lineTo(26, -124);
  ctx.lineTo(14, -134);
  ctx.lineTo(34, -124);
  ctx.lineTo(14, -114);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lightning bolt prop for 'ok'
  if (pose === 'ok') {
    ctx.fillStyle = '#ffe052';
    ctx.beginPath();
    ctx.moveTo(-78, -68);
    ctx.lineTo(-54, -68);
    ctx.lineTo(-68, -42);
    ctx.lineTo(-50, -42);
    ctx.lineTo(-82, -2);
    ctx.lineTo(-72, -32);
    ctx.lineTo(-88, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'thanks') {
    drawHeart(ctx, -72, -74, 20, '#ff6b81');
    drawHeart(ctx, 74, -74, 18, '#6bdcff');
  } else if (pose === 'sorry') {
    drawSweatDrop(ctx, -64, -64, 1);
    drawSweatDrop(ctx, 64, -58, 1);
  } else if (pose === 'cheer') {
    // Cozy warm cup
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.roundRect(-24, 54, 48, 36, 10);
    ctx.fill();
    ctx.stroke();
    drawStar(ctx, 74, -66, 16, 7, '#7cf0c8');
  } else if (pose === 'busy') {
    // Cooling snowflake sparkles
    drawStar(ctx, 76, -64, 16, 6, '#9ae6ff');
    drawStar(ctx, -76, -62, 14, 6, '#9ae6ff');
  }

  drawChibiEyesAndMouth(ctx, 0, -34, pose, '#ff8e3c', '#32b5e8');
  ctx.restore();
}

function drawChibiSdg14Boss(ctx: CanvasRenderingContext2D, pose: BossStickerDef['pose']) {
  const cx = 256;
  const cy = 226;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#1b2e38';
  ctx.lineWidth = 4.5;

  // Flowing wave hair silhouette behind head
  ctx.fillStyle = '#38dce8';
  ctx.beginPath();
  ctx.moveTo(-48, -62);
  ctx.quadraticCurveTo(-98, -20, -88, 66);
  ctx.quadraticCurveTo(-60, 88, -44, 52);
  ctx.lineTo(44, 52);
  ctx.quadraticCurveTo(60, 88, 88, 66);
  ctx.quadraticCurveTo(98, -20, 48, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Teal ocean gown
  ctx.fillStyle = '#1d7580';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.quadraticCurveTo(-72, 108, -66, 118);
  ctx.lineTo(66, 118);
  ctx.quadraticCurveTo(72, 108, 42, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Translucent seafoam wave collar
  ctx.fillStyle = '#8ef5ec';
  ctx.beginPath();
  ctx.ellipse(0, 26, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = '#d4f2f5';
  ctx.beginPath();
  ctx.arc(0, -32, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Coral antlers + Nautilus pearl crown
  ctx.fillStyle = '#f27972';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 18, -76);
    ctx.quadraticCurveTo(side * 42, -108, side * 52, -118);
    ctx.quadraticCurveTo(side * 28, -94, side * 32, -72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = '#fff5e6';
  ctx.beginPath();
  ctx.arc(0, -86, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#62e5f5';
  ctx.beginPath();
  ctx.arc(0, -86, 8, 0, Math.PI * 2);
  ctx.fill();

  // Cute arms & props
  ctx.fillStyle = '#d4f2f5';
  if (pose === 'busy') {
    // Clasped pleading hands
    ctx.beginPath();
    ctx.ellipse(0, 56, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawStar(ctx, -70, -68, 14, 6, '#ffd86b');
    drawStar(ctx, 74, -64, 16, 7, '#7ef5ff');
  } else if (pose === 'cheer') {
    // Trident raised!
    ctx.strokeStyle = '#ffe9c7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(76, 80);
    ctx.lineTo(76, -86);
    ctx.stroke();
    ctx.fillStyle = '#f27972';
    ctx.strokeStyle = '#1b2e38';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(56, -98, 40, 12, 6);
    ctx.fill();
    ctx.stroke();
    drawStar(ctx, -78, -68, 18, 7, '#ffd86b');
  } else if (pose === 'sorry') {
    // Cute ocean bubbles & teardrops
    ctx.fillStyle = '#9befff';
    ctx.beginPath();
    ctx.arc(-68, -62, 12, 0, Math.PI * 2);
    ctx.arc(72, -52, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'thanks') {
    drawHeart(ctx, -74, -66, 20, '#ff8599');
    drawHeart(ctx, 74, -66, 18, '#5ee8f5');
  } else if (pose === 'ok') {
    // Crescent moon & sleepy bubble
    ctx.fillStyle = '#ffe58a';
    ctx.beginPath();
    ctx.arc(76, -74, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (pose === 'ok') {
    // Peaceful sleepy closed eyes
    ctx.strokeStyle = '#1b2e38';
    ctx.lineWidth = 4.5;
    [-20, 20].forEach((ox) => {
      ctx.beginPath();
      ctx.arc(ox, -32, 9, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(0, -14, 5, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    drawChibiEyesAndMouth(ctx, 0, -32, pose, '#1888a8');
  }
  ctx.restore();
}

function drawChibiSdg15Boss(ctx: CanvasRenderingContext2D, pose: BossStickerDef['pose']) {
  const cx = 256;
  const cy = 228;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#291f14';
  ctx.lineWidth = 4.5;

  // Vine & leaf cloak hair
  ctx.fillStyle = '#3b823c';
  ctx.beginPath();
  ctx.moveTo(-48, -56);
  ctx.quadraticCurveTo(-96, 8, -82, 82);
  ctx.lineTo(82, 82);
  ctx.quadraticCurveTo(96, 8, 48, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bark & amber vein dress
  ctx.fillStyle = '#6b4c2b';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.quadraticCurveTo(-68, 108, -64, 118);
  ctx.lineTo(64, 118);
  ctx.quadraticCurveTo(68, 108, 42, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Leaf mantle collar
  ctx.fillStyle = '#5bb352';
  ctx.beginPath();
  ctx.ellipse(0, 26, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden seed gem on chest
  ctx.fillStyle = '#7cf78f';
  ctx.beginPath();
  ctx.arc(0, 56, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Antlers
  ctx.strokeStyle = '#593d20';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 20, -72);
    ctx.quadraticCurveTo(side * 44, -108, side * 56, -126);
    ctx.moveTo(side * 38, -96);
    ctx.lineTo(side * 24, -124);
    ctx.moveTo(side * 46, -108);
    ctx.lineTo(side * 72, -104);
    ctx.stroke();
  });

  // Face
  ctx.fillStyle = '#efe2cf';
  ctx.strokeStyle = '#291f14';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, -32, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crown wildflowers
  drawFlower(ctx, -26, -74, 13, '#ffd54f');
  drawFlower(ctx, 26, -74, 13, '#ff98b5');
  drawFlower(ctx, 0, -82, 15, '#ffe57f');

  if (pose === 'thanks') {
    drawFlower(ctx, -78, -54, 16, '#ffd54f');
    drawHeart(ctx, 78, -56, 20, '#6ed470');
  } else if (pose === 'sorry') {
    drawSweatDrop(ctx, 64, -56, 1);
  } else if (pose === 'cheer') {
    drawStar(ctx, -82, -74, 18, 8, '#ffe066');
    drawStar(ctx, 84, -68, 16, 7, '#8ef58a');
  } else if (pose === 'ok') {
    // Raised fist / emerald seed glow
    ctx.fillStyle = '#8ef58a';
    ctx.beginPath();
    ctx.arc(76, -56, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawStar(ctx, -80, -64, 15, 6, '#ffe066');
  } else if (pose === 'busy') {
    // Thumbs-up!
    ctx.fillStyle = '#efe2cf';
    ctx.beginPath();
    ctx.roundRect(56, -18, 34, 42, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(64, -38, 14, 24, 7);
    ctx.fill();
    ctx.stroke();
    drawFlower(ctx, -76, -54, 14, '#ffe57f');
  }

  drawChibiEyesAndMouth(ctx, 0, -32, pose, '#3b8c42');
  ctx.restore();
}

function drawCaptionPlate(ctx: CanvasRenderingContext2D, def: BossStickerDef) {
  const cx = 256;
  const cy = 418;

  ctx.save();
  // Soft rounded pill ribbon behind bold text for maximum chat legibility
  ctx.font = '900 54px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';
  const metrics = ctx.measureText(def.caption);
  const pillW = Math.min(440, Math.max(210, metrics.width + 64));
  const pillH = 74;

  ctx.fillStyle = def.bgTint;
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2, cy - pillH / 2, pillW, pillH, 32);
  ctx.fill();
  ctx.stroke();

  // Inner accent highlight
  ctx.strokeStyle = def.accentColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - pillW / 2 + 6, cy - pillH / 2 + 6, pillW - 12, pillH - 12, 26);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 9;
  ctx.strokeText(def.caption, cx, cy + 2);
  ctx.fillStyle = def.accentColor;
  ctx.fillText(def.caption, cx, cy + 2);
  ctx.restore();
}

export function renderBossStickerDataUrl(def: BossStickerDef): string {
  const size = 512;
  const artCanvas = document.createElement('canvas');
  artCanvas.width = size;
  artCanvas.height = size;
  const actx = artCanvas.getContext('2d')!;

  // Subtle translucent halo backing behind character
  const glow = actx.createRadialGradient(256, 226, 24, 256, 226, 175);
  glow.addColorStop(0, def.bgTint);
  glow.addColorStop(0.75, `${def.accentColor}40`);
  glow.addColorStop(1, `${def.accentColor}00`);
  actx.fillStyle = glow;
  actx.beginPath();
  actx.arc(256, 226, 175, 0, Math.PI * 2);
  actx.fill();

  if (def.sdg === 'SDG7') drawChibiSdg7Boss(actx, def.pose);
  else if (def.sdg === 'SDG13') drawChibiSdg13Boss(actx, def.pose);
  else if (def.sdg === 'SDG14') drawChibiSdg14Boss(actx, def.pose);
  else drawChibiSdg15Boss(actx, def.pose);

  drawCaptionPlate(actx, def);

  // Build crisp white die-cut sticker silhouette mask
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = size;
  maskCanvas.height = size;
  const mctx = maskCanvas.getContext('2d')!;
  mctx.drawImage(artCanvas, 0, 0);
  mctx.globalCompositeOperation = 'source-in';
  mctx.fillStyle = '#ffffff';
  mctx.fillRect(0, 0, size, size);

  // Final output with smooth die-cut white border + subtle drop shadow
  const outCanvas = document.createElement('canvas');
  outCanvas.width = size;
  outCanvas.height = size;
  const octx = outCanvas.getContext('2d')!;

  octx.save();
  octx.shadowColor = 'rgba(0, 0, 0, 0.28)';
  octx.shadowBlur = 10;
  octx.shadowOffsetY = 5;
  const outlineRadius = 11;
  const steps = 20;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    octx.drawImage(maskCanvas, Math.cos(a) * outlineRadius, Math.sin(a) * outlineRadius);
  }
  octx.restore();

  octx.drawImage(artCanvas, 0, 0);
  return outCanvas.toDataURL('image/png');
}

// Lightweight zero-dependency CRC32 + STORE PKZIP packager for 1-click multi-sticker download
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function createStickersZipBlob(
  entries: { filename: string; dataUrl: string }[]
): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const data = dataUrlToUint8Array(entry.dataUrl);
    const nameBytes = encoder.encode(entry.filename);
    const crc = crc32(data);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE (no compression needed for PNG)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
    type: 'application/zip',
  });
}
