/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/player.js
 * НАЗНАЧЕНИЕ: Космический корабль игрока.
 */

export class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.isDragging = false;
    this.initialized = false;

    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this.maxHp = 100;
    this.hp = 100;
    this.maxFuel = 100;
    this.shotRange = 135;
    this.cannons = 1;

    this.width = 66;
    this.height = 42;
    this.hitRadius = 23;
  }

  applyUpgrades(stats, restoreFull = false) {
    if (!stats) return;
    this.maxHp = stats.maxHp;
    if (restoreFull) {
      this.hp = this.maxHp;
    } else {
      this.hp = Math.min(this.hp, this.maxHp);
    }
    this.maxFuel = stats.maxFuel;
    this.shotRange = stats.shotRange;
    this.cannons = stats.cannons;
    this.width = stats.width;
    this.height = stats.height;
    this.hitRadius = stats.hitRadius;
  }

  reset(width, height) {
    this.hp = this.maxHp;
    this.isDragging = false;
    this.x = width / 2;
    this.y = height / 2;
  }

  resize(width, height) {
    if (!this.initialized) {
      this.x = width / 2;
      this.y = height / 2;
      this.initialized = true;
    } else {
      this.x = Math.min(Math.max(this.width / 2, this.x), width - this.width / 2);
      this.y = Math.min(Math.max(this.height / 2, this.y), height - this.height / 2);
    }
  }

  bindControls(canvas) {
    canvas.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (e.pointerType === 'mouse') {
        this.moveTo(e.clientX, e.clientY, canvas.width, canvas.height);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;

      if (e.pointerType === 'mouse') {
        this.moveTo(e.clientX, e.clientY, canvas.width, canvas.height);
      } else {
        const dx = e.clientX - this.lastPointerX;
        const dy = e.clientY - this.lastPointerY;
        this.lastPointerX = e.clientX;
        this.lastPointerY = e.clientY;

        this.moveTo(this.x + dx, this.y + dy, canvas.width, canvas.height);
      }
    });

    window.addEventListener('pointerup', () => {
      this.isDragging = false;
    });

    window.addEventListener('pointercancel', () => {
      this.isDragging = false;
    });
  }

  moveTo(targetX, targetY, screenWidth, screenHeight) {
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    this.x = Math.min(Math.max(halfW, targetX), screenWidth - halfW);
    this.y = Math.min(Math.max(halfH, targetY), screenHeight - halfH);
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    return true;
  }

  update(dt) {}

  draw(ctx) {
    const halfW = this.width / 2;
    const halfH = this.height / 2;

    ctx.save();
    ctx.translate(this.x, this.y);

    // 1. Визуальные стволы пушек
    ctx.fillStyle = '#00ffff';
    if (this.cannons === 1) {
      ctx.fillRect(-2, -halfH - 7, 4, 9);
    } else if (this.cannons === 2) {
      const w1 = halfW * 0.55;
      ctx.fillRect(-w1 - 2, -halfH * 0.35 - 7, 4, 10);
      ctx.fillRect(w1 - 2, -halfH * 0.35 - 7, 4, 10);
    } else if (this.cannons === 3) {
      const w1 = halfW * 0.62;
      ctx.fillRect(-2, -halfH - 7, 4, 9);
      ctx.fillRect(-w1 - 2, -halfH * 0.25 - 7, 4, 10);
      ctx.fillRect(w1 - 2, -halfH * 0.25 - 7, 4, 10);
    } else if (this.cannons >= 4) {
      const innerW = halfW * 0.34;
      const outerW = halfW * 0.74;
      ctx.fillRect(-innerW - 2, -halfH * 0.65 - 7, 4, 10);
      ctx.fillRect(innerW - 2, -halfH * 0.65 - 7, 4, 10);
      ctx.fillRect(-outerW - 2, -halfH * 0.1 - 7, 4, 10);
      ctx.fillRect(outerW - 2, -halfH * 0.1 - 7, 4, 10);
    }

    // 2. Свечение двигателей сзади
    const flamePulse = 9 + Math.random() * 6;
    ctx.fillStyle = this.cannons >= 3 ? '#ffaa00' : '#00e5ff';
    ctx.beginPath();
    ctx.arc(-halfW * 0.45, 4, flamePulse * 0.5, 0, Math.PI * 2);
    ctx.arc(halfW * 0.45, 4, flamePulse * 0.5, 0, Math.PI * 2);
    if (this.cannons >= 3) {
      ctx.arc(0, 6, flamePulse * 0.6, 0, Math.PI * 2);
    }
    ctx.fill();

    // 3. Основной корпус звездолёта
    ctx.fillStyle = this.cannons >= 4 ? '#fff0d4' : '#d0e8ff';
    ctx.strokeStyle = this.cannons >= 4 ? '#ffaa00' : '#00aaff';
    ctx.lineWidth = 2;

    ctx.beginPath();
    if (this.cannons >= 3) {
      ctx.moveTo(0, -halfH);
      ctx.lineTo(halfW * 0.45, -halfH * 0.35);
      ctx.lineTo(halfW, halfH * 0.35);
      ctx.lineTo(halfW * 0.75, halfH);
      ctx.lineTo(0, halfH * 0.55);
      ctx.lineTo(-halfW * 0.75, halfH);
      ctx.lineTo(-halfW, halfH * 0.35);
      ctx.lineTo(-halfW * 0.45, -halfH * 0.35);
    } else {
      ctx.moveTo(0, -halfH);
      ctx.lineTo(halfW, halfH);
      ctx.lineTo(0, halfH * 0.5);
      ctx.lineTo(-halfW, halfH);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Кабина пилота
    ctx.fillStyle = this.cannons >= 4 ? '#c66900' : '#0077cc';
    ctx.beginPath();
    ctx.moveTo(0, -halfH * 0.65);
    ctx.lineTo(halfW * 0.26, halfH * 0.3);
    ctx.lineTo(-halfW * 0.26, halfH * 0.3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
