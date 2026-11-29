/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/base.js
 * НАЗНАЧЕНИЕ: Кампания из 5 уникальных Космических баз (боссов уровней):
 *   1. АВАНПОСТ «СТРАЖ»      — стальной шестиугольный орбитальный пост с вращающимся радаром (90 HP).
 *   2. ФОРТ «БАСТИОН»        — тяжёлый сине-стальной ромбовидный форт с 2 турелями (170 HP).
 *   3. СТАНЦИЯ «МОЛОТ»       — индустриальный крейсер-молот с бронекрыльями и 2 турелями (260 HP).
 *   4. ЦИТАДЕЛЬ «НЕМЕЗИДА»   — багрово-чёрная крепость с клинками и 3 турелями (360 HP).
 *   5. ФЛАГМАН «ЛЕВИАФАН»    — гигантская цитадель со щитом, крыльевыми турелями и ускоренными пулями (480 HP).
 *   Каждая база окружена импульсным силовым периметром, не позволяющим расстреливать её в упор.
 */

export class SpaceBaseManager {
  constructor() {
    this.base = null;
    this.baseDistances = new Array(80, 180, 300, 440, 600);
    this.nextBaseDistance = this.baseDistances[0];
    this.level = 1;
    this.maxBases = 5;
  }

  reset() {
    this.base = null;
    this.nextBaseDistance = this.baseDistances[0];
    this.level = 1;
  }


  isActive() {
    return this.base !== null;
  }

  isCombatReady() {
    return this.base !== null && this.base.state === 'COMBAT';
  }

   getBaseBlueprint(level) {
    if (level === 1) {
      return {
        name: 'АВАНПОСТ «СТРАЖ»',
        hp: 190,
        turrets: 1,
        fireInterval: 820,
        guards: 2,
        hasWings: false,
        wingTurrets: false,
        hasShield: false,
        randomSpeedBoost: 0,
        radius: 54,
        coreColor: '#ff4d6d',
        hullColor: '#2d1436',
        plateColor: '#4c1d57'
      };
    }
    if (level === 2) {
      return {
        name: 'ФОРТ «БАСТИОН»',
        hp: 340,
        turrets: 2,
        fireInterval: 1050,
        guards: 2,
        hasWings: false,
        wingTurrets: false,
        hasShield: false,
        randomSpeedBoost: 0,
        radius: 58,
        coreColor: '#ff7b00',
        hullColor: '#331832',
        plateColor: '#59254a'
      };
    }
    if (level === 3) {
      return {
        name: 'СТАНЦИЯ «МОЛОТ»',
        hp: 520,
        turrets: 2,
        fireInterval: 900,
        guards: 3,
        hasWings: true,
        wingTurrets: false,
        hasShield: false,
        randomSpeedBoost: 0,
        radius: 62,
        coreColor: '#ff006e',
        hullColor: '#241738',
        plateColor: '#3f2463'
      };
    }
    if (level === 4) {
      return {
        name: 'ЦИТАДЕЛЬ «НЕМЕЗИДА»',
        hp: 720,
        turrets: 3,
        fireInterval: 1100,
        guards: 3,
        hasWings: true,
        wingTurrets: false,
        hasShield: false,
        randomSpeedBoost: 0,
        radius: 66,
        coreColor: '#ffbe0b',
        hullColor: '#361328',
        plateColor: '#611c43'
      };
    }
    return {
      name: 'ФЛАГМАН «ЛЕВИАФАН»',
      hp: 980,
      turrets: 3,
      fireInterval: 980,
      guards: 4,
      hasWings: true,
      wingTurrets: true,
      hasShield: true,
      randomSpeedBoost: 0.15,
      radius: 70,
      coreColor: '#00f5d4',
      hullColor: '#1b1538',
      plateColor: '#382266'
    };
  }

  createTurretConfigs(count, baseInterval, wingTurrets = false) {
    const list = new Array();

    if (count === 1) {
      list.push({
        offsetX: 0,
        offsetY: 0.28,
        timer: baseInterval * 0.6,
        interval: baseInterval
      });
    } else if (count === 2) {
      list.push({
        offsetX: -0.42,
        offsetY: 0.24,
        timer: baseInterval * 0.75,
        interval: baseInterval * 0.94
      });
      list.push({
        offsetX: 0.42,
        offsetY: 0.24,
        timer: baseInterval * 0.25,
        interval: baseInterval * 1.06
      });
    } else {
      const sideX = wingTurrets ? 1.15 : 0.48;
      const sideY = wingTurrets ? 0.08 : 0.2;

      list.push({
        offsetX: -sideX,
        offsetY: sideY,
        timer: baseInterval * 0.85,
        interval: baseInterval * 0.92
      });
      list.push({
        offsetX: 0,
        offsetY: 0.32,
        timer: baseInterval * 0.50,
        interval: baseInterval * 1.0
      });
      list.push({
        offsetX: sideX,
        offsetY: sideY,
        timer: baseInterval * 0.15,
        interval: baseInterval * 1.08
      });
    }

    return list;
  }

  checkSpawn(distanceParsecs, screenWidth, screenHeight, enemyManager) {
    if (this.base !== null || this.level > this.maxBases) return false;

    if (distanceParsecs >= this.nextBaseDistance) {
      this.spawnBase(screenWidth, screenHeight, enemyManager);
      return true;
    }
    return false;
  }

  spawnBase(screenWidth, screenHeight, enemyManager) {
    const bp = this.getBaseBlueprint(this.level);
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2;
    const combatY = Math.max(98, screenHeight * 0.22);

    this.base = {
      level: bp.level,
      name: bp.name,
      x: centerX,
      y: centerY,
      targetY: combatY,
      scale: 0.05,
      state: 'APPROACHING',
      radius: bp.radius,
      repulsorRadius: bp.radius * 1.55, // Радиус анти-таранного силового поля
      hp: bp.hp,
      maxHp: bp.hp,
      turretList: this.createTurretConfigs(bp.turrets, bp.fireInterval, bp.wingTurrets),
      hasShield: bp.hasShield,
      randomSpeedBoost: bp.randomSpeedBoost,
      hullMain: bp.hullMain,
      hullDark: bp.hullDark,
      accent: bp.accent,
      coreColor: bp.coreColor,
      animAngle: 0,
      hitFlash: 0,
      repulsorFlash: 0
    };

    const guardCount = bp.guards;
    const maxSpread = Math.min(screenWidth * 0.4, 175);

    for (let i = 0; i < guardCount; i++) {
      const ratio = guardCount === 1 ? 0 : (i / (guardCount - 1)) * 2 - 1;
      const offsetX = ratio * maxSpread;
      const gx = Math.min(Math.max(65, centerX + offsetX), screenWidth - 65);
      const gy = combatY + 55 + Math.abs(ratio) * 18;

      enemyManager.enemies.push({
        x: centerX + offsetX * 0.15,
        y: centerY + 10,
        targetX: gx,
        targetY: gy,
        scale: 0.05,
        state: 'APPROACHING',
        vx: (ratio < 0 ? -1 : 1) * (2.0 + this.level * 0.15),
        wavePhase: Math.random() * Math.PI * 2,
        width: 74,
        height: 46,
        radius: 32,
        hp: this.level >= 3 ? 7 : 5,
        maxHp: this.level >= 3 ? 7 : 5,
        hitFlash: 0,
        fireTimer: 700 + i * 250,
        fireInterval: Math.max(1250, 1750 - this.level * 90)
      });
    }
  }

  update(dt, player, enemyManager, screenWidth, screenHeight) {
    if (!this.base) return;
    const safeDt = Math.min(dt, 50);
    const factor = safeDt / 16.67;

    this.base.x = screenWidth / 2;
    this.base.targetY = Math.max(98, screenHeight * 0.22);
    this.base.animAngle += 0.022 * factor;

    if (this.base.hitFlash > 0) {
      this.base.hitFlash = Math.max(0, this.base.hitFlash - safeDt);
    }
    if (this.base.repulsorFlash > 0) {
      this.base.repulsorFlash = Math.max(0, this.base.repulsorFlash - safeDt);
    }

    if (this.base.state === 'APPROACHING') {
      this.base.scale += 0.0085 * factor;
      this.base.y += (this.base.targetY - this.base.y) * 0.035 * factor;

      if (this.base.scale >= 1.0) {
        this.base.scale = 1.0;
        this.base.y = this.base.targetY;
        this.base.state = 'COMBAT';
      }
      return;
    }

    this.base.y = this.base.targetY;

    for (const turret of this.base.turretList) {
      turret.timer += safeDt;
      if (turret.timer >= turret.interval) {
        turret.timer = (Math.random() - 0.5) * (turret.interval * 0.24);

        const muzzleX = this.base.x + turret.offsetX * this.base.radius;
        const muzzleY = this.base.y + (turret.offsetY + 0.35) * this.base.radius;

        const baseAngle = Math.atan2(player.y - muzzleY, player.x - muzzleX);
        const spread = (Math.random() - 0.5) * 0.28;

        const baseSpeed = 4.6 + (this.level - 1) * 0.15;
        const boostMultiplier = 1 + Math.random() * this.base.randomSpeedBoost;
        const finalSpeed = baseSpeed * boostMultiplier;

        enemyManager.spawnAngledBullet(muzzleX, muzzleY, baseAngle + spread, finalSpeed);
      }
    }
  }

  onBaseDestroyed() {
    const defeatedName = this.base ? this.base.name : 'БАЗА';
    const wasFinal = this.level >= this.maxBases;
    this.base = null;
    this.level += 1;
    if (this.level <= this.maxBases) {
      this.nextBaseDistance = this.baseDistances[this.level - 1];
    }
    return { wasFinal: wasFinal, defeatedName: defeatedName };
  }


  // Отрисовка многоугольника с заданным числом граней
  drawPolygon(ctx, sides, radius, rotationOffset = 0) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2 + rotationOffset;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  draw(ctx, worldScale = 1.0) {
    if (!this.base) return;

    const b = this.base;
    const totalScale = b.scale * worldScale;
    const r = b.radius * totalScale;
    const repR = b.repulsorRadius * totalScale;
    const alpha = Math.min(1, b.scale * 3);
    const isHit = b.hitFlash > 0;

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.globalAlpha = alpha;

    // 0. Силовой периметр ближнего боя (не даёт парковаться в упор под пушками)
    // 0. Яркий пульсирующий силовой периметр ближнего боя
    if (b.state === 'COMBAT') {
      ctx.save();
      const pulse = 0.7 + Math.sin(b.animAngle * 6) * 0.25;
      ctx.shadowColor = b.repulsorFlash > 0 ? '#ffffff' : '#ff2a55';
      ctx.shadowBlur = (b.repulsorFlash > 0 ? 18 : 12) * totalScale;
      ctx.strokeStyle = b.repulsorFlash > 0 ? '#ffffff' : 'rgba(255, 75, 115, ' + pulse + ')';
      ctx.lineWidth = (b.repulsorFlash > 0 ? 5 : 3) * totalScale;
      ctx.setLineDash(new Array(14 * totalScale, 8 * totalScale));
      ctx.lineDashOffset = -b.animAngle * 45;
      ctx.beginPath();
      ctx.arc(0, 0, repR, 0, Math.PI * 2);
      ctx.stroke();

      // Чёткая тонкая светлая линия по контуру, чтобы граница читалась на любом фоне
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 220, 230, 0.6)';
      ctx.lineWidth = 1.2 * totalScale;
      ctx.setLineDash(new Array());
      ctx.beginPath();
      ctx.arc(0, 0, repR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }


    // 1. Внешний вращающийся энергощит у 5-й финальной базы
    if (b.hasShield) {
      ctx.save();
      ctx.rotate(b.animAngle * 1.2);
ctx.strokeStyle = '#00f5d4';
ctx.lineWidth = 4 * totalScale;
ctx.setLineDash(new Array(30 * totalScale, 16 * totalScale));
ctx.beginPath();
ctx.arc(0, 0, r * 1.38, 0, Math.PI * 2);
ctx.stroke();
ctx.restore();
}
// 2. Уникальные конструктивные элементы для каждой из 5 баз
ctx.lineWidth = Math.max(1.5, 2.5 * totalScale);
if (b.level === 1) {
// БАЗА 1: «Страж» — строгий шестиугольный корпус + вращающаяся антенна радара сверху
ctx.save();
ctx.translate(0, -r * 0.75);
ctx.rotate(b.animAngle * 1.6);
ctx.strokeStyle = b.accent;
ctx.beginPath();
ctx.moveTo(-r * 0.35, 0);
ctx.lineTo(r * 0.35, 0);
ctx.stroke();
ctx.restore();
ctx.fillStyle = isHit ? '#ffffff' : b.hullMain;
ctx.strokeStyle = isHit ? '#ffffff' : b.accent;
this.drawPolygon(ctx, 6, r * 0.9, Math.PI / 6);
ctx.fill();
ctx.stroke();
// Внутренняя бронеплита
ctx.fillStyle = b.hullDark;
this.drawPolygon(ctx, 6, r * 0.58, Math.PI / 6);
ctx.fill();
ctx.stroke();
} else if (b.level === 2) {
// БАЗА 2: «Бастион» — тяжёлые боковые бастионы + восьмиугольная цитадель
ctx.fillStyle = isHit ? '#ffffff' : b.hullDark;
ctx.strokeStyle = isHit ? '#ffffff' : b.accent;
ctx.fillRect(-r * 1.15, -r * 0.32, r * 2.3, r * 0.64);
ctx.strokeRect(-r * 1.15, -r * 0.32, r * 2.3, r * 0.64);
ctx.fillStyle = isHit ? '#ffffff' : b.hullMain;
this.drawPolygon(ctx, 8, r * 0.92, Math.PI / 8);
ctx.fill();
ctx.stroke();
// Перекрестие бронелистов
ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
ctx.beginPath();
ctx.moveTo(-r * 0.65, -r * 0.65);
ctx.lineTo(r * 0.65, r * 0.65);
ctx.moveTo(r * 0.65, -r * 0.65);
ctx.lineTo(-r * 0.65, r * 0.65);
ctx.stroke();
} else if (b.level === 3) {
// БАЗА 3: «Молот» — широкие индустриальные крылья-молоты + радиаторные решётки
ctx.fillStyle = isHit ? '#ffffff' : b.hullDark;
ctx.strokeStyle = isHit ? '#ffffff' : b.accent;
ctx.fillRect(-r * 1.45, -r * 0.25, r * 2.9, r * 0.5);
ctx.strokeRect(-r * 1.45, -r * 0.25, r * 2.9, r * 0.5);
// Бронированные набалдашники на концах крыльев
ctx.fillStyle = isHit ? '#ffffff' : b.hullMain;
ctx.fillRect(-r * 1.52, -r * 0.45, r * 0.34, r * 0.9);
ctx.strokeRect(-r * 1.52, -r * 0.45, r * 0.34, r * 0.9);
ctx.fillRect(r * 1.18, -r * 0.45, r * 0.34, r * 0.9);
ctx.strokeRect(r * 1.18, -r * 0.45, r * 0.34, r * 0.9);
this.drawPolygon(ctx, 8, r * 0.88, Math.PI / 8);
ctx.fill();
ctx.stroke();
} else if (b.level === 4) {
// БАЗА 4: «Немезида» — агрессивные скошенные клинки по бокам + двойной корпус
ctx.fillStyle = isHit ? '#ffffff' : b.hullDark;
ctx.strokeStyle = isHit ? '#ffffff' : b.accent;
ctx.beginPath();
ctx.moveTo(-r * 1.55, r * 0.42);
ctx.lineTo(-r * 1.1, -r * 0.48);
ctx.lineTo(r * 1.1, -r * 0.48);
ctx.lineTo(r * 1.55, r * 0.42);
ctx.lineTo(r * 0.85, r * 0.15);
ctx.lineTo(-r * 0.85, r * 0.15);
ctx.closePath();
ctx.fill();
ctx.stroke();
ctx.fillStyle = isHit ? '#ffffff' : b.hullMain;
this.drawPolygon(ctx, 8, r * 0.88, Math.PI / 8);
ctx.fill();
ctx.stroke();
} else {
// БАЗА 5: «Левиафан» — массивные орудийные платформы на крыльях + корона флагмана
ctx.fillStyle = isHit ? '#ffffff' : b.hullDark;
ctx.strokeStyle = isHit ? '#ffffff' : b.accent;
ctx.fillRect(-r * 1.48, -r * 0.24, r * 2.96, r * 0.48);
ctx.strokeRect(-r * 1.48, -r * 0.24, r * 2.96, r * 0.48);
// Орудийные бастионы на крыльях
ctx.fillStyle = isHit ? '#ffffff' : b.hullMain;
ctx.fillRect(-r * 1.38, -r * 0.38, r * 0.46, r * 0.76);
ctx.strokeRect(-r * 1.38, -r * 0.38, r * 0.46, r * 0.76);
ctx.fillRect(r * 0.92, -r * 0.38, r * 0.46, r * 0.76);
ctx.strokeRect(r * 0.92, -r * 0.38, r * 0.46, r * 0.76);
this.drawPolygon(ctx, 10, r * 0.92, 0);
ctx.fill();
ctx.stroke();
}
// 3. Светящийся энергетический реактор в центре базы
const corePulse = 1 + Math.sin(b.animAngle * 3) * 0.12;
ctx.fillStyle = b.coreColor;
ctx.beginPath();
ctx.arc(0, -r * 0.12, r * 0.22 * corePulse, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.arc(0, -r * 0.12, r * 0.09 * corePulse, 0, Math.PI * 2);
ctx.fill();
// 4. Прямоугольные бронированные турели со сдвоенными стволами
const boxW = r * 0.34;
const boxH = r * 0.26;
const barrelW = 3.2 * totalScale;
const barrelH = r * 0.34;
for (const turret of b.turretList) {
const tx = turret.offsetX * r;
const ty = turret.offsetY * r;
// Два параллельных ствола на каждой турели
ctx.fillStyle = '#e2e8f0';
ctx.fillRect(tx - barrelW * 1.4, ty + boxH / 2 - 2 * totalScale, barrelW, barrelH);
ctx.fillRect(tx + barrelW * 0.4, ty + boxH / 2 - 2 * totalScale, barrelW, barrelH);
// Бронированный кожух турели
ctx.fillStyle = b.hullDark;
ctx.strokeStyle = b.accent;
ctx.lineWidth = Math.max(1.2, 2 * totalScale);
ctx.fillRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);
ctx.strokeRect(tx - boxW / 2, ty - boxH / 2, boxW, boxH);
// Красный прицельный визор турели
ctx.fillStyle = '#ff0a54';
ctx.fillRect(tx - boxW * 0.28, ty - boxH * 0.12, boxW * 0.56, boxH * 0.24);
}
ctx.restore();
// 5. Уникальное название базы и полоска прочности
if (b.scale >= 0.65) {
const barWidth = Math.max(155, r * 2.6);
const barHeight = 9;
const barX = b.x - barWidth / 2;
const barY = b.y - r - 24;
ctx.save();
ctx.globalAlpha = Math.min(1, (b.scale - 0.65) * 3);
ctx.fillStyle = '#ffd700';
ctx.font = 'bold 14px Segoe UI, sans-serif';
ctx.textAlign = 'center';
ctx.fillText(b.name, b.x, barY - 7);
ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
ctx.fillRect(barX, barY, barWidth, barHeight);
ctx.fillStyle = '#ff2a55';
ctx.fillRect(barX, barY, barWidth * (b.hp / b.maxHp), barHeight);
ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
ctx.lineWidth = 1;
ctx.strokeRect(barX, barY, barWidth, barHeight);
ctx.restore();
}
}
}