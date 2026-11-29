/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/starfield.js
 * НАЗНАЧЕНИЕ: Генерация и отрисовка бесконечного потока звёзд с псевдо-3D перспективой.
 *   Звёзды появляются в глубине экрана (z = 1.0) и летят на игрока к краям экрана (z -> 0.02),
 *   увеличиваясь в размере и яркости. Распределены равномерно без пауз и пульсаций.
 */

export class Starfield {
  constructor(starCount = 220) {
    this.starCount = starCount;
    this.stars = new Array();
    this.width = 0;
    this.height = 0;
    this.speed = 0.008; // Базовая скорость полёта звёзд (увеличивается в режиме 'PLAYING')
  }

  resize(width, height) {
    this.width = width;
    this.height = height;

    // При первом запуске равномерно заполняем всё пространство от центра до краёв
    if (this.stars.length === 0) {
      for (let i = 0; i < this.starCount; i++) {
        const initialZ = 0.05 + (i / this.starCount) * 0.95;
        this.stars.push(this.createStar(initialZ));
      }
    }
  }

  // Создание новой звезды в нормализованных координатах (-1.1 ... +1.1) на заданной глубине z
  createStar(zDepth = 1.0) {
    return {
      x: (Math.random() - 0.5) * 2.2,
      y: (Math.random() - 0.5) * 2.2,
      z: zDepth
    };
  }

  update(dt) {
    const safeDt = Math.min(dt, 50); // Защита от рывков при сворачивании вкладки
    const step = this.speed * (safeDt / 16.67);

    for (const star of this.stars) {
      star.z -= step; // Приближение звезды к камере игрока

      // Если звезда пролетела мимо камеры, возвращаем её в глубину космоса
      if (star.z <= 0.02) {
        star.x = (Math.random() - 0.5) * 2.2;
        star.y = (Math.random() - 0.5) * 2.2;
        star.z = 0.95 + Math.random() * 0.05;
      }
    }
  }

  draw(ctx) {
    const centerX = this.width / 2;
    const centerY = this.height / 2;

    for (const star of this.stars) {
      // Перспективная проекция 3D-координат (x, y, z) на 2D-экран
      const screenX = centerX + (star.x / star.z) * centerX;
      const screenY = centerY + (star.y / star.z) * centerY;

      // Если звезда вышла за пределы экрана раньше времени — сразу перерождаем в глубине
      if (screenX < 0 || screenX > this.width || screenY < 0 || screenY > this.height) {
        star.x = (Math.random() - 0.5) * 2.2;
        star.y = (Math.random() - 0.5) * 2.2;
        star.z = 0.95 + Math.random() * 0.05;
        continue;
      }

      // Чем ближе звезда (меньше z), тем она крупнее и ярче
      const progress = 1 - star.z;
      const radius = Math.max(0.6, progress * 2.6);
      const alpha = Math.min(1, progress * 1.4);

      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

