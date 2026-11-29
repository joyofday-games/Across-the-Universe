/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/explosions.js
 * НАЗНАЧЕНИЕ: Визуальный эффект взрыва при уничтожении астероидов и врагов.
 *   Создаёт разлетающиеся искры и осколки, которые плавно затухают и исчезают.
 */

export class ExplosionManager {
  constructor() {
    this.particles = new Array();
  }

  reset() {
    this.particles = new Array();
  }

  // Запуск взрыва в точке (x, y) с заданным базовым размером объекта
  spawnExplosion(x, y, baseRadius = 25) {
    const particleCount = 18;
    const colors = ['#ffffff', '#ffea00', '#ff8800', '#ff3300'];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;

      this.particles.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.max(2, (baseRadius * 0.14) * (0.6 + Math.random() * 0.8)),
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0,                                 // Жизнь частицы от 1.0 до 0.0
        decay: 0.025 + Math.random() * 0.025       // Скорость затухания
      });
    }
  }

  update(dt) {
    const safeDt = Math.min(dt, 50);
    const factor = safeDt / 16.67;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * factor;
      p.y += p.vy * factor;
      p.life -= p.decay * factor;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
