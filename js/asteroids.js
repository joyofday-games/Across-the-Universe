/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/asteroids.js
 * НАЗНАЧЕНИЕ: Генерация, 3D-полёт, прочность и отрисовка космических самородков (астероидов).
 *   Поддерживает два типа самородков (оба с полоской здоровья при повреждении):
 *   1. Золотые самородки ('gold', 6 HP) — при разрушении дают +1 золотой самородок в счётчик игрока.
 *   2. Красные топливные самородки ('fuel', 5 HP — разбиваются немного быстрее золотых) —
 *      при разрушении дают +10 единиц топлива.
 *   Столкновение любого самородка с кораблём игрока наносит 25 урона броне.
 */

export class AsteroidManager {
  constructor() {
    this.asteroids = new Array();
    this.spawnInterval = 1150;
    this.spawnTimer = 600;
    this.elapsedTime = 0;
  }

  reset() {
    this.asteroids = new Array();
    this.spawnTimer = 600;
    this.elapsedTime = 0;
  }

  update(dt, screenWidth, screenHeight) {
    const safeDt = Math.min(dt, 50);
    this.elapsedTime += safeDt;

    // Постепенно сокращаем интервал появления самородков (от 1150 мс до 680 мс)
    const currentInterval = Math.max(680, this.spawnInterval - this.elapsedTime * 0.005);

    this.spawnTimer += safeDt;
    if (this.spawnTimer >= currentInterval) {
      this.spawnTimer = 0;
      this.spawnAsteroid(screenWidth, screenHeight);
    }

    const factor = safeDt / 16.67;

    for (let i = this.asteroids.length - 1; i >= 0; i--) {
      const a = this.asteroids.at(i);

      // Приближение к камере игрока
      a.scale += a.approachSpeed * factor;

      // Разлёт от центра экрана к краям (3D-перспектива)
      a.x += a.vx * a.scale * factor;
      a.y += a.vy * a.scale * factor;

      // Вращение вокруг оси
      a.rotation += a.rotSpeed * factor;

      if (a.hitFlash > 0) {
        a.hitFlash = Math.max(0, a.hitFlash - safeDt);
      }

      a.currentRadius = a.baseRadius * a.scale;

      const margin = a.currentRadius + 50;
      if (
        a.scale >= 1.35 ||
        a.x < -margin ||
        a.x > screenWidth + margin ||
        a.y < -margin ||
        a.y > screenHeight + margin
      ) {
        this.asteroids.splice(i, 1);
      }
    }
  }

  // Создание золотого (6 HP) или красного топливного (5 HP) самородка
  spawnAsteroid(screenWidth, screenHeight) {
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2;

    const offsetX = (Math.random() - 0.5) * (screenWidth * 0.28);
    const offsetY = (Math.random() - 0.5) * (screenHeight * 0.28);

    const angle = Math.atan2(offsetY, offsetX);
    const spreadSpeed = 1.4 + Math.random() * 1.4;

    const verticesCount = 8 + Math.floor(Math.random() * 4);
    const shapeOffsets = new Array();
    for (let i = 0; i < verticesCount; i++) {
      shapeOffsets.push(0.75 + Math.random() * 0.45);
    }

    // Около 45% самородков — красные топливные (5 HP), остальные 55% — золотые (6 HP)
    const isFuel = Math.random() < 0.35;
    const maxHp = isFuel ? 4 : 5 ;

    this.asteroids.push({
      x: centerX + offsetX,
      y: centerY + offsetY,
      vx: Math.cos(angle) * spreadSpeed,
      vy: Math.sin(angle) * spreadSpeed,
      scale: 0.08,
      approachSpeed: 0.0065 + Math.random() * 0.0025,
            baseRadius: isFuel ? 38 + Math.random() * 8 : 35 + Math.random() * 8,
      currentRadius: 4,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      shapeOffsets: shapeOffsets,
      hp: maxHp,
      maxHp: maxHp,
      isFuel: isFuel,
      hitFlash: 0,
      color: isFuel ? '#9e2a2b' : '#cfa31d',
      borderColor: isFuel ? '#ff9f1c' : '#fff08a',
      barColor: isFuel ? '#ff9f1c' : '#ffd700'
    });
  }

  draw(ctx) {
    for (const a of this.asteroids) {
      const alpha = Math.min(1, a.scale * 3.5);

      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rotation);
      ctx.globalAlpha = alpha;

      if (a.hitFlash > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#ffea00';
      } else {
        ctx.fillStyle = a.color;
        ctx.strokeStyle = a.borderColor;
      }

      ctx.lineWidth = Math.max(1, 2.5 * a.scale);

      ctx.beginPath();
      const total = a.shapeOffsets.length;
      for (let i = 0; i < total; i++) {
        const angle = (i / total) * Math.PI * 2;
        const r = a.currentRadius * a.shapeOffsets[i];
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      // Полоска здоровья отображается над любым повреждённым самородком (и золотым, и красным)
      if (a.hp < a.maxHp && a.scale >= 0.25) {
        const barWidth = a.currentRadius * 1.4;
        const barHeight = Math.max(4, 6 * a.scale);
        const barX = a.x - barWidth / 2;
        const barY = a.y - a.currentRadius - 12;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(barX, barY, barWidth, barHeight);

        ctx.fillStyle = a.barColor;
        ctx.fillRect(barX, barY, barWidth * (a.hp / a.maxHp), barHeight);
        ctx.restore();
      }
    }
  }
}
