/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/enemies.js
 * НАЗНАЧЕНИЕ: Вражеские космические перехватчики и их стрельба.
 *   Сложность врагов масштабируется в зависимости от текущего сектора (1–5):
 *   - Сектор 1–2: враги по 5 HP, интервал 11 с -> 9 с, до 2 на экране.
 *   - Сектор 3–4: враги по 7 HP, интервал 7.5 с -> 6.5 с, до 3 на экране.
 *   - Сектор 5:   элитные враги по 9 HP, интервал 5.5 с, до 3 на экране.
 */

export class EnemyManager {
  constructor() {
    this.enemies = new Array();
    this.enemyBullets = new Array();
    this.spawnTimer = 0;
  }

  reset() {
    this.enemies = new Array();
    this.enemyBullets = new Array();
    this.spawnTimer = 8000;
  }

  getDifficultyConfig(sectorLevel) {
    if (sectorLevel <= 1) {
      return { interval: 11000, maxEnemies: 2, enemyHp: 5, fireInterval: 1700 };
    }
    if (sectorLevel === 2) {
      return { interval: 9000, maxEnemies: 2, enemyHp: 5, fireInterval: 1550 };
    }
    if (sectorLevel === 3) {
      return { interval: 7500, maxEnemies: 3, enemyHp: 7, fireInterval: 1450 };
    }
    if (sectorLevel === 4) {
      return { interval: 6500, maxEnemies: 3, enemyHp: 7, fireInterval: 1350 };
    }
    return { interval: 5500, maxEnemies: 3, enemyHp: 9, fireInterval: 1200 };
  }

  update(dt, distanceParsecs, player, screenWidth, screenHeight, sectorLevel = 1, isBaseActive = false) {
    const safeDt = Math.min(dt, 50);
    const factor = safeDt / 16.67;
    const diff = this.getDifficultyConfig(sectorLevel);

    // Новые враги из глубины появляются после 15 парсек (и не спавнятся поверх активного боя с базой)
    if (!isBaseActive && distanceParsecs >= 15 && this.enemies.length < diff.maxEnemies) {
      this.spawnTimer += safeDt;
      if (this.spawnTimer >= diff.interval) {
        this.spawnTimer = 0;
        this.spawnEnemy(screenWidth, screenHeight, diff);
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies.at(i);

      if (e.hitFlash > 0) {
        e.hitFlash = Math.max(0, e.hitFlash - safeDt);
      }

      if (e.state === 'APPROACHING') {
        e.scale += 0.0085 * factor;
        e.x += (e.targetX - e.x) * 0.035 * factor;
        e.y += (e.targetY - e.y) * 0.035 * factor;

        if (e.scale >= 1.0) {
          e.scale = 1.0;
          e.state = 'COMBAT';
        }
      } else if (e.state === 'COMBAT') {
        e.x += e.vx * factor;
        e.y += Math.sin(e.wavePhase) * 1.1 * factor;
        e.wavePhase += 0.04 * factor;

        const marginX = 65;
        if (e.x < marginX) {
          e.x = marginX;
          e.vx = Math.abs(e.vx);
        } else if (e.x > screenWidth - marginX) {
          e.x = screenWidth - marginX;
          e.vx = -Math.abs(e.vx);
        }

        e.y = Math.min(Math.max(70, e.y), screenHeight * 0.52);

        e.fireTimer += safeDt;
        if (e.fireTimer >= e.fireInterval) {
          e.fireTimer = 0;
          this.spawnEnemyBullet(e.x, e.y + 20, player.x, player.y);
        }
      }
    }

    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets.at(i);
      b.x += b.vx * factor;
      b.y += b.vy * factor;

      if (b.x < -30 || b.x > screenWidth + 30 || b.y < -30 || b.y > screenHeight + 30) {
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  spawnEnemy(screenWidth, screenHeight, diff) {
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2;

    const targetX = 90 + Math.random() * (screenWidth - 180);
    const targetY = 90 + Math.random() * (screenHeight * 0.32);

    this.enemies.push({
      x: centerX + (Math.random() - 0.5) * 80,
      y: centerY + (Math.random() - 0.5) * 60,
      targetX: targetX,
      targetY: targetY,
      scale: 0.08,
      state: 'APPROACHING',
      vx: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 1.2),
      wavePhase: Math.random() * Math.PI * 2,
      width: 74,
      height: 46,
      radius: 32,
      hp: diff.enemyHp,
      maxHp: diff.enemyHp,
      hitFlash: 0,
      fireTimer: 800,
      fireInterval: diff.fireInterval
    });
  }

  spawnEnemyBullet(startX, startY, targetX, targetY) {
    const angle = Math.atan2(targetY - startY, targetX - startX);
    const speed = 4.6;

    this.enemyBullets.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 6
    });
  }

  spawnAngledBullet(startX, startY, angle, speed = 4.6) {
    this.enemyBullets.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 6
    });
  }

  draw(ctx) {
    for (const e of this.enemies) {
      const alpha = Math.min(1, e.scale * 3);

      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(e.scale, e.scale);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = '#ff2a55';
      ctx.beginPath();
      ctx.arc(-18, -14, 5 + Math.random() * 3, 0, Math.PI * 2);
      ctx.arc(18, -14, 5 + Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();

      if (e.hitFlash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffea00';
      } else {
        ctx.fillStyle = e.maxHp >= 9 ? '#590d22' : '#3b0d36';
        ctx.strokeStyle = e.maxHp >= 7 ? '#ffaa00' : '#ff2a85';
      }
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(0, e.height / 2);
      ctx.lineTo(e.width / 2, -e.height / 3);
      ctx.lineTo(16, -e.height / 2);
      ctx.lineTo(0, -e.height / 4);
      ctx.lineTo(-16, -e.height / 2);
      ctx.lineTo(-e.width / 2, -e.height / 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ff0055';
      ctx.beginPath();
      ctx.arc(0, 4, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (e.scale >= 0.5) {
        const barWidth = 56 * e.scale;
        const barHeight = 5;
        const barX = e.x - barWidth / 2;
        const barY = e.y - (e.height / 2) * e.scale - 14;

        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = '#ff2a85';
        ctx.fillRect(barX, barY, barWidth * (e.hp / e.maxHp), barHeight);
        ctx.restore();
      }
    }

    for (const b of this.enemyBullets) {
      ctx.save();
      ctx.fillStyle = '#ff2a55';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffccd5';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
