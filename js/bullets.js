/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/bullets.js
 * НАЗНАЧЕНИЕ: Автоматическая непрерывная стрельба из пушек корабля игрока.
 *   Поддерживает 1, 2, 3 или 4 ствола и динамическую дальность выстрела (maxDistance),
 *   которая увеличивается при покупке обвесов в Ангаре.
 */

export class BulletManager {
  constructor() {
    this.bullets = new Array();
    this.fireInterval = 200;
    this.fireTimer = this.fireInterval;
    this.speed = 7.5;
    this.maxDistance = 135;
  }

  reset() {
    this.bullets = new Array();
    this.fireTimer = this.fireInterval;
  }

  update(dt, player) {
    const safeDt = Math.min(dt, 50);

    this.fireTimer += safeDt;
    if (this.fireTimer >= this.fireInterval) {
      this.fireTimer = 0;
      this.spawnVolley(player);
    }

    const step = this.speed * (safeDt / 16.67);

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets.at(i);
      b.y -= step;
      b.traveled += step;

      if (b.traveled >= this.maxDistance || b.y < 0) {
        this.bullets.splice(i, 1);
      }
    }
  }

  // Выпуск залпа из 1, 2, 3 или 4 пушек корабля
  spawnVolley(player) {
    const cannons = player.cannons || 1;
    const halfW = player.width / 2;
    const halfH = player.height / 2;

    if (cannons === 1) {
      this.addBullet(player.x, player.y - halfH);
    } else if (cannons === 2) {
      const offset = halfW * 0.55;
      this.addBullet(player.x - offset, player.y - halfH * 0.35);
      this.addBullet(player.x + offset, player.y - halfH * 0.35);
    } else if (cannons === 3) {
      const offset = halfW * 0.62;
      this.addBullet(player.x, player.y - halfH);
      this.addBullet(player.x - offset, player.y - halfH * 0.25);
      this.addBullet(player.x + offset, player.y - halfH * 0.25);
    } else if (cannons >= 4) {
      const innerOffset = halfW * 0.34;
      const outerOffset = halfW * 0.74;
      this.addBullet(player.x - innerOffset, player.y - halfH * 0.65);
      this.addBullet(player.x + innerOffset, player.y - halfH * 0.65);
      this.addBullet(player.x - outerOffset, player.y - halfH * 0.1);
      this.addBullet(player.x + outerOffset, player.y - halfH * 0.1);
    }
  }

  addBullet(x, y) {
    this.bullets.push({
      x: x,
      y: y,
      traveled: 0
    });
  }

  draw(ctx) {
    for (const b of this.bullets) {
      const progress = b.traveled / this.maxDistance;
      const radius = Math.max(1.8, 6 * (1 - progress * 0.7));
      const alpha = Math.max(0.2, 1 - progress * 0.8);

      ctx.fillStyle = 'rgba(0, 255, 255, ' + alpha + ')';
      ctx.beginPath();
      ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, ' + alpha + ')';
      ctx.beginPath();
      ctx.arc(b.x, b.y, radius * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
