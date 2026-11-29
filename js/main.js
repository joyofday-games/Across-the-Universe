/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D аркадный космический шутер)
 * ОПИСАНИЕ ИГРЫ:
 *   Игрок управляет космическим кораблём (вид сзади, полёт от пользователя вглубь экрана).
 *   Кроссплатформенное управление через Pointer Events (мышь на ПК / тачпад-сдвиг на смартфоне).
 *   ГЛАВНОЕ МЕНЮ:
 *   - «Играть», «Легенда» (с портретом седого командора), «Ангар» (4 обвеса + сброс), «Черный рынок»,
 *     «Звук» (вкл/выкл звуковых эффектов) и «Тест звуков» (прослушивание всех игровых звуков).
 *   КАМПАНИЯ ИЗ 5 УНИКАЛЬНЫХ БАЗ:
 *   1. Аванпост «Страж» -> 2. Форт «Бастион» -> 3. Станция «Молот» ->
 *   4. Цитадель «Немезида» -> 5. Флагман «Левиафан».
 *
 * МОДУЛЬ: js/main.js
 * НАЗНАЧЕНИЕ: Главная точка входа. Управляет состояниями игры, меню, звуковыми эффектами,
 *   Ангаром обвесов, боем с 5 базами, сохранением самородков и главным игровым циклом.
 */

import { Starfield } from './starfield.js';
import { Player } from './player.js';
import { BulletManager } from './bullets.js';
import { AsteroidManager } from './asteroids.js';
import { EnemyManager } from './enemies.js';
import { SpaceBaseManager } from './base.js';
import { ExplosionManager } from './explosions.js';
import { UPGRADES_CATALOG, HangarManager } from './ships.js';

import { SOUND_TEST_LIST, AudioManager } from './audio.js?v=7';

import { platformSDK } from './sdk.js?v=10';





const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const gameoverTitle = document.getElementById('gameover-title');
const victoryScreen = document.getElementById('victory-screen');

const playBtn = document.getElementById('play-btn');
const restartBtn = document.getElementById('restart-btn');
const menuBtn = document.getElementById('menu-btn');
const victoryRestartBtn = document.getElementById('victory-restart-btn');
const victoryMenuBtn = document.getElementById('victory-menu-btn');

const legendBtn = document.getElementById('legend-btn');
const hangarBtn = document.getElementById('hangar-btn');

const marketBtn = document.getElementById('market-btn');
const toggleMusicBtn = document.getElementById('toggle-music-btn');
const toggleSfxBtn = document.getElementById('toggle-sfx-btn');
const soundLabBtn = document.getElementById('sound-lab-btn');


const infoModal = document.getElementById('info-modal');
const modalTitle = document.getElementById('modal-title');
const modalText = document.getElementById('modal-text');
const modalCloseBtn = document.getElementById('modal-close-btn');
const commanderPortrait = document.getElementById('commander-portrait');

const hangarModal = document.getElementById('hangar-modal');
const hangarGoldDisplay = document.getElementById('hangar-gold-display');
const hangarList = document.getElementById('hangar-list');
const hangarResetBtn = document.getElementById('hangar-reset-btn');
const hangarCloseBtn = document.getElementById('hangar-close-btn');

const soundLabModal = document.getElementById('sound-lab-modal');
const soundLabList = document.getElementById('sound-lab-list');
const soundLabCloseBtn = document.getElementById('sound-lab-close-btn');

const hud = document.getElementById('hud');
const goldDisplay = document.getElementById('gold-display');
const distanceDisplay = document.getElementById('distance-display');
const fuelDisplay = document.getElementById('fuel-display');
const healthDisplay = document.getElementById('health-display');
const finalDistanceDisplay = document.getElementById('final-distance');

let gameState = 'MENU';
let lastTime = 0;
let victoryFloatPhase = 0;

let distanceParsecs = 0;
let fuel = 20;

const savedGoldRaw = localStorage.getItem('ttu_gold_nuggets_v1');
let goldNuggets = savedGoldRaw !== null ? parseInt(savedGoldRaw, 10) : 0;
if (savedGoldRaw === null) {
  localStorage.setItem('ttu_gold_nuggets_v1', String(goldNuggets));
}


let damageFlashTimer = 0;
let shakeTimer = 0;
let bannerTimer = 0;
let bannerLines = new Array();
let worldScale = 1.0;

const starfield = new Starfield(220);
const player = new Player();
const hangarManager = new HangarManager();
const audioManager = new AudioManager();
player.applyUpgrades(hangarManager.getComputedStats());

const bulletManager = new BulletManager();
const asteroidManager = new AsteroidManager();
const enemyManager = new EnemyManager();
const baseManager = new SpaceBaseManager();
const explosionManager = new ExplosionManager();

player.bindControls(canvas);

function updateSfxButtonUI() {
  if (!toggleSfxBtn) return;
  toggleSfxBtn.textContent = audioManager.sfxEnabled ? '🔊 Звуки: ВКЛ' : '🔇 Звуки: ВЫКЛ';
  if (audioManager.sfxEnabled) {
    toggleSfxBtn.classList.remove('muted');
  } else {
    toggleSfxBtn.classList.add('muted');
  }
}

function updateMusicButtonUI() {
  if (!toggleMusicBtn) return;
  toggleMusicBtn.textContent = audioManager.musicEnabled ? '🎵 Музыка: ВКЛ' : '🔇 Музыка: ВЫКЛ';
  if (audioManager.musicEnabled) {
    toggleMusicBtn.classList.remove('muted');
  } else {
    toggleMusicBtn.classList.add('muted');
  }
}

updateSfxButtonUI();
updateMusicButtonUI();

if (toggleSfxBtn) {
  toggleSfxBtn.addEventListener('click', () => {
    audioManager.toggleSfx();
    updateSfxButtonUI();
  });
}

if (toggleMusicBtn) {
  toggleMusicBtn.addEventListener('click', () => {
    audioManager.toggleMusic();
    updateMusicButtonUI();
  });
}

document.addEventListener('visibilitychange', () => {
  audioManager.handleVisibilityChange();
});


function renderSoundLab() {
  if (!soundLabList) return;
  soundLabList.innerHTML = '';

  for (const item of SOUND_TEST_LIST) {
    const btn = document.createElement('button');
    btn.className = 'btn-secondary';
    btn.style.width = '100%';
    btn.style.textAlign = 'left';
    btn.textContent = '▶  ' + item.label;

    btn.addEventListener('click', () => {
      audioManager.playByKey(item.key, true);
    });

    soundLabList.appendChild(btn);
  }
}

if (soundLabBtn) {
  soundLabBtn.addEventListener('click', () => {
    audioManager.playClick();
    requestMobileFullscreen();
    renderSoundLab();
    if (soundLabModal) soundLabModal.classList.remove('hidden');
  });
}

if (soundLabCloseBtn) {
  soundLabCloseBtn.addEventListener('click', () => {
    audioManager.playClick();
    if (soundLabModal) soundLabModal.classList.add('hidden');
  });
}

function syncPlayerStatsWithWorld() {
  const stats = hangarManager.getComputedStats();
  player.applyUpgrades(stats);
  bulletManager.maxDistance = stats.shotRange * worldScale;
}

function handleResize() {
  const realWidth = document.documentElement.clientWidth || window.innerWidth;
  const realHeight = document.documentElement.clientHeight || window.innerHeight;

  canvas.width = realWidth;
  canvas.height = realHeight;

  const minSide = Math.min(realWidth, realHeight);
  worldScale = Math.min(1.0, Math.max(0.68, minSide / 620));
  syncPlayerStatsWithWorld();

  starfield.resize(canvas.width, canvas.height);
  player.resize(canvas.width, canvas.height);
}

function handleFullscreenResize() {
  handleResize();
  if (gameState === 'PLAYING' && distanceParsecs < 0.5 && !player.isDragging) {
    player.reset(canvas.width, canvas.height);
  }
}

window.addEventListener('resize', handleFullscreenResize);
document.addEventListener('fullscreenchange', () => {
  setTimeout(handleFullscreenResize, 120);
});
handleResize();

function requestMobileFullscreen() {
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  if (!isTouch) return;

  const target = document.documentElement;
  if (!document.fullscreenElement && target.requestFullscreen) {
    target.requestFullscreen({ navigationUI: 'hide' }).then(() => {
      setTimeout(handleFullscreenResize, 120);
    }).catch(() => {});
  }
}

function showBanner(lines, duration = 5200) {
  bannerLines = Array.isArray(lines) ? lines : new Array(lines);
  bannerTimer = duration;
}

function updateGoldUI() {
  if (!goldDisplay) return;
  goldDisplay.removeAttribute('style');
  goldDisplay.textContent = String(goldNuggets);
}

function addGoldNugget(amount = 1) {
  goldNuggets += amount;
  localStorage.setItem('ttu_gold_nuggets_v1', String(goldNuggets));
  updateGoldUI();
}


function addFuel(amount) {
  fuel = Math.min(player.maxFuel, fuel + amount);
  updateFuelUI();
}

function updateDistanceUI() {
  if (!distanceDisplay) return;
  const parsecs = Math.floor(distanceParsecs);
  distanceDisplay.textContent = parsecs + ' парсек';
}

function updateFuelUI() {
  if (!fuelDisplay) return;
  const displayFuel = Math.max(0, Math.ceil(fuel));
  fuelDisplay.textContent = '⛽ ' + displayFuel + '/' + player.maxFuel;

  if (displayFuel <= 5) {
    fuelDisplay.classList.add('low');
  } else {
    fuelDisplay.classList.remove('low');
  }
}

function updateHealthUI() {
  if (!healthDisplay) return;
  healthDisplay.textContent = '🛡️ ' + player.hp;

  if (player.hp <= 25) {
    healthDisplay.classList.add('low');
  } else {
    healthDisplay.classList.remove('low');
  }
}

function openInfoModal(title, description, showCommander = false) {
  if (!infoModal) return;
  modalTitle.textContent = title;
  modalText.textContent = description;

  if (commanderPortrait) {
    if (showCommander) {
      commanderPortrait.classList.remove('hidden');
    } else {
      commanderPortrait.classList.add('hidden');
    }
  }

  infoModal.classList.remove('hidden');
}

if (legendBtn) {
  legendBtn.addEventListener('click', () => {
    audioManager.playClick();
    requestMobileFullscreen();
    openInfoModal(
      'Легенда',
      'Пилот! Твоя цель уничтожить базы противника. Проникни в космос насколько сможешь! Обеспечение урезано, поэтому топливо и средства соберёшь прямо в космосе. Выполнять!',
      true
    );
  });
}

if (marketBtn) {
  marketBtn.addEventListener('click', () => {
    audioManager.playClick();
    requestMobileFullscreen();
    openInfoModal('Черный рынок', '', false);

       modalText.innerHTML =
      '<p style="margin-bottom: 16px;">Посмотри короткий рекламный ролик и получи <b>+50 золотых самородков</b> на счёт!</p>' +
      '<button id="watch-ad-gold-btn" class="btn-primary" style="width: 100%;">📺 Получить +50 🟡</button>';

    const watchAdBtn = document.getElementById('watch-ad-gold-btn');
    if (watchAdBtn) {
      watchAdBtn.addEventListener('click', () => {
        audioManager.playClick();
        watchAdBtn.disabled = true;
        watchAdBtn.textContent = '⏳ Идёт показ рекламы...';
        const wasSfxOn = audioManager.sfxEnabled;

        let rewarded = false;
        platformSDK.showRewardedAd({
          onOpen: () => {
            audioManager.sfxEnabled = false;
          },
          onRewarded: () => {
            rewarded = true;
            audioManager.sfxEnabled = wasSfxOn;
            addGoldNugget(50);
            if (wasSfxOn) audioManager.playUpgrade();
          },
          onClose: () => {
            audioManager.sfxEnabled = wasSfxOn;
            watchAdBtn.disabled = false;
            watchAdBtn.textContent = rewarded
              ? '📺 Получить ещё +50 🟡'
              : '❌ Реклама сейчас недоступна';
          }
        });

      });
    }

  });
}


if (modalCloseBtn) {
  modalCloseBtn.addEventListener('click', () => {
    audioManager.playClick();
    infoModal.classList.add('hidden');
  });
}

function getUpgradeValueText(upgradeId, stats) {
  if (upgradeId === 'armor') return stats.maxHp + ' HP';
  if (upgradeId === 'fuelTank') return stats.maxFuel + ' ед.';
  if (upgradeId === 'range') return stats.shotRange + ' px';
  if (upgradeId === 'cannons') return stats.cannons + ' шт. (размер ' + stats.width + '×' + stats.height + ')';
  return '';
}

function renderHangar() {
if (!hangarList || !hangarGoldDisplay) return;
hangarGoldDisplay.textContent = String(goldNuggets);
hangarList.innerHTML = '';
const currentStats = hangarManager.getComputedStats();
for (const upg of UPGRADES_CATALOG) {
const level = hangarManager.getLevel(upg.id);
const isMax = level >= upg.maxLevel;
const nextPrice = hangarManager.getNextPrice(upg.id);
const card = document.createElement('div');
card.className = 'ship-item' + (isMax ? ' selected' : '');
let btnClass = 'ship-action-btn ';
let btnText = '';
let disabled = false;
if (isMax) {
btnClass += 'equipped';
btnText = 'Макс.';
disabled = true;
} else {
btnClass += 'buy';
btnText = 'Улучшить (' + nextPrice + ')';
disabled = goldNuggets < nextPrice;
}
const valueLabel = getUpgradeValueText(upg.id, currentStats);

card.innerHTML =
  '<div>' +
  '<div class="ship-name">' + upg.name + ' (Ур. ' + level + '/' + upg.maxLevel + ')</div>' +
  '<div class="ship-stats">Сейчас: ' + valueLabel + '</div>' +
  '<div class="ship-desc">' + upg.description + '</div>' +
  '</div>' +
'<button class="' + btnClass + '"' + (disabled ? ' disabled' : '') + '>' + btnText + '</button>';


const actionBtn = card.querySelector('button');
actionBtn.addEventListener('click', () => {
const res = hangarManager.buyUpgrade(upg.id, goldNuggets);
if (res.success) {
audioManager.playUpgrade();

goldNuggets = res.newGold;
localStorage.setItem('ttu_gold_nuggets_v1', String(goldNuggets));
updateGoldUI();


syncPlayerStatsWithWorld();
renderHangar();
}
});
hangarList.appendChild(card);
}
if (hangarResetBtn) {
  const refund = hangarManager.getRefundAmount();
  hangarResetBtn.textContent = refund > 0 ? 'Продать всё снаряжение (+' + refund + ' 🟡)' : 'Снаряжение базовое';
  hangarResetBtn.disabled = refund <= 0;
}
}


if (hangarBtn) {
hangarBtn.addEventListener('click', () => {
audioManager.playClick();
requestMobileFullscreen();
renderHangar();
if (hangarModal) hangarModal.classList.remove('hidden');
});
}

if (hangarResetBtn) {
  hangarResetBtn.addEventListener('click', () => {
    const refund = hangarManager.sellAllUpgrades();
    if (refund > 0) {
      audioManager.playUpgrade();
      addGoldNugget(refund);
    } else {
      audioManager.playClick();
    }
    syncPlayerStatsWithWorld();
    renderHangar();
  });
}



if (hangarCloseBtn) {
hangarCloseBtn.addEventListener('click', () => {
audioManager.playClick();
if (hangarModal) hangarModal.classList.add('hidden');
});
}

function returnToMainMenu() {
audioManager.playClick();
audioManager.stopMusic();
gameState = 'MENU';


starfield.speed = 0.008;
if (gameoverScreen) gameoverScreen.classList.add('hidden');
if (victoryScreen) victoryScreen.classList.add('hidden');
if (hud) hud.classList.add('hidden');
if (startScreen) startScreen.classList.remove('hidden');
}
function startNewGame() {
audioManager.playClick();
audioManager.startMusic();
requestMobileFullscreen();


handleResize();
gameState = 'PLAYING';
damageFlashTimer = 0;
shakeTimer = 0;
bannerTimer = 0;
distanceParsecs = 0;
fuel = 20;
if (startScreen) startScreen.classList.add('hidden');
if (gameoverScreen) gameoverScreen.classList.add('hidden');
if (victoryScreen) victoryScreen.classList.add('hidden');
if (hud) hud.classList.remove('hidden');
syncPlayerStatsWithWorld();
starfield.speed = 0.015;
updateGoldUI();
updateDistanceUI();
updateFuelUI();
player.reset(canvas.width, canvas.height);
updateHealthUI();
bulletManager.reset();
asteroidManager.reset();
enemyManager.reset();
baseManager.reset();
explosionManager.reset();
setTimeout(() => {
handleResize();
if (!player.isDragging) {
player.x = canvas.width / 2;
player.y = canvas.height / 2;
}
}, 300);
}
if (playBtn) playBtn.addEventListener('click', startNewGame);
if (restartBtn) restartBtn.addEventListener('click', startNewGame);
if (victoryRestartBtn) victoryRestartBtn.addEventListener('click', startNewGame);
if (menuBtn) menuBtn.addEventListener('click', returnToMainMenu);
if (victoryMenuBtn) victoryMenuBtn.addEventListener('click', returnToMainMenu);

function triggerGameOver(reasonText = 'Корабль уничтожен') {
gameState = 'GAMEOVER';
starfield.speed = 0.008;
audioManager.stopMusic();
audioManager.playExplosionBig();


explosionManager.spawnExplosion(player.x, player.y, 55 * worldScale);
if (hud) hud.classList.add('hidden');
if (gameoverTitle) gameoverTitle.textContent = reasonText;
if (finalDistanceDisplay) finalDistanceDisplay.textContent = Math.floor(distanceParsecs) + ' парсек';
if (gameoverScreen) gameoverScreen.classList.remove('hidden');
}

function triggerVictory() {
gameState = 'VICTORY';
victoryFloatPhase = 0;
starfield.speed = 0.018;
audioManager.stopMusic();
audioManager.playVictory();
audioManager.startMusic();


bulletManager.reset();
asteroidManager.reset();
enemyManager.reset();
player.x = canvas.width / 2;
player.y = canvas.height * 0.28;
if (hud) hud.classList.add('hidden');
if (victoryScreen) victoryScreen.classList.remove('hidden');
}
function checkPlayerBulletCollisions() {
const bullets = bulletManager.bullets;
const asteroids = asteroidManager.asteroids;
const enemies = enemyManager.enemies;
const base = baseManager.base;
for (let i = bullets.length - 1; i >= 0; i--) {
const b = bullets.at(i);
let bulletUsed = false;
// 1. Попадания по Космической базе
if (base && base.scale >= 0.6) {
const baseHitR = base.radius * base.scale * worldScale;
const distToBase = Math.hypot(b.x - base.x, b.y - base.y);
if (distToBase <= baseHitR + 6) {
bullets.splice(i, 1);
bulletUsed = true;
base.hp -= 1;
base.hitFlash = 80;
explosionManager.spawnExplosion(b.x, b.y, 12 * worldScale);
if (base.hp <= 0) {
const defeatedLevel = baseManager.level;
const result = baseManager.onBaseDestroyed();
const goldBonus = 20 + defeatedLevel * 5;
const fuelBonus = 25 + defeatedLevel * 5;
const repairAmount = Math.round(player.maxHp * 0.4);
addGoldNugget(goldBonus);
addFuel(fuelBonus);
player.hp = Math.min(player.maxHp, player.hp + repairAmount);
updateHealthUI();
starfield.speed = 0.015 + (baseManager.level - 1) * 0.002;
if (result.wasFinal) {
// Эпичный каскад взрывов 5-й финальной базы («Левиафан») перед победой
audioManager.playExplosionFinal();
shakeTimer = 1100;
damageFlashTimer = 350;
explosionManager.spawnExplosion(base.x, base.y, 120 * worldScale);
explosionManager.spawnExplosion(base.x - 65, base.y + 10, 75 * worldScale);
explosionManager.spawnExplosion(base.x + 65, base.y + 10, 75 * worldScale);
setTimeout(() => {
explosionManager.spawnExplosion(base.x - 30, base.y - 25, 95 * worldScale);
explosionManager.spawnExplosion(base.x + 35, base.y + 25, 95 * worldScale);
}, 240);
setTimeout(() => {
explosionManager.spawnExplosion(base.x, base.y, 145 * worldScale);
}, 540);
triggerVictory();
return;
}
audioManager.playExplosionBig();
shakeTimer = 450;
explosionManager.spawnExplosion(base.x, base.y, 85 * worldScale);
explosionManager.spawnExplosion(base.x - 45, base.y + 15, 50 * worldScale);
explosionManager.spawnExplosion(base.x + 45, base.y + 15, 50 * worldScale);
showBanner(new Array(
result.defeatedName + ' УНИЧТОЖЕН!',
'+' + goldBonus + ' ЗОЛОТА • +' + fuelBonus + ' ТОПЛИВА • РЕМОНТ +' + repairAmount
), 5200);
} else {
audioManager.playHitBase();
}
continue;
}
}
// 2. Попадания по метеоритам (золотым и топливным — без звука заправки)
for (let j = asteroids.length - 1; j >= 0; j--) {
const a = asteroids.at(j);
if (a.scale < 0.25) continue;
const hitR = a.currentRadius * worldScale;
const distance = Math.hypot(b.x - a.x, b.y - a.y);
if (distance <= hitR + 6) {
bullets.splice(i, 1);
bulletUsed = true;
a.hp -= 1;
a.hitFlash = 90;
if (a.hp <= 0) {
audioManager.playExplosionAsteroid();
explosionManager.spawnExplosion(a.x, a.y, hitR || 20);
asteroids.splice(j, 1);

if (a.isFuel) {
addFuel(7);
} else {
addGoldNugget(1);
addFuel(1);
}


} else {
audioManager.playHitAsteroid();
}
break;
}
}
if (bulletUsed) continue;
// 3. Попадания по вражеским кораблям
for (let k = enemies.length - 1; k >= 0; k--) {
const e = enemies.at(k);
if (e.scale < 0.6) continue;
const enemyHitR = e.radius * e.scale * worldScale;
const distance = Math.hypot(b.x - e.x, b.y - e.y);
if (distance <= enemyHitR + 6) {
bullets.splice(i, 1);
e.hp -= 1;
e.hitFlash = 90;
if (e.hp <= 0) {
audioManager.playExplosionEnemy();
explosionManager.spawnExplosion(e.x, e.y, 42 * worldScale);
enemies.splice(k, 1);
player.hp = Math.min(player.maxHp, player.hp + 10);
updateHealthUI();
} else {
audioManager.playHitEnemy();
}
break;
}
}
}
}
function checkPlayerHazards() {
const asteroids = asteroidManager.asteroids;
const enemyBullets = enemyManager.enemyBullets;
const base = baseManager.base;
const playerHitRadius = (player.hitRadius || 23) * worldScale;
// 1. Импульсный силовой периметр Космической базы
if (base && baseManager.isCombatReady()) {
const repulsorHitR = base.repulsorRadius * worldScale;
const distToBase = Math.hypot(player.x - base.x, player.y - base.y);
if (distToBase <= repulsorHitR + playerHitRadius) {
audioManager.playHit();
explosionManager.spawnExplosion(player.x, player.y, 38 * worldScale);
base.repulsorFlash = 260;
player.takeDamage(30);
damageFlashTimer = 260;
shakeTimer = 240;
const pushY = base.y + repulsorHitR + playerHitRadius + 65;
player.y = Math.min(canvas.height - player.height / 2, pushY);
updateHealthUI();
if (player.hp <= 0) {
triggerGameOver('Корабль уничтожен');
return;
}
}
}
if (!baseManager.isCombatReady()) {
for (let i = asteroids.length - 1; i >= 0; i--) {
const a = asteroids.at(i);
if (a.scale < 0.82 || a.scale > 1.25) continue;
const hitR = a.currentRadius * worldScale;
const distance = Math.hypot(player.x - a.x, player.y - a.y);
if (distance <= hitR + playerHitRadius) {
audioManager.playCrash();
explosionManager.spawnExplosion(a.x, a.y, hitR);



explosionManager.spawnExplosion(player.x, player.y, 32 * worldScale);
asteroids.splice(i, 1);
player.takeDamage(25);
damageFlashTimer = 250;
shakeTimer = 220;
updateHealthUI();
if (player.hp <= 0) {
triggerGameOver('Корабль уничтожен');
return;
}
}
}
}
for (let i = enemyBullets.length - 1; i >= 0; i--) {
const eb = enemyBullets.at(i);
const distance = Math.hypot(player.x - eb.x, player.y - eb.y);
if (distance <= playerHitRadius + eb.radius * worldScale) {
audioManager.playHit();
explosionManager.spawnExplosion(eb.x, eb.y, 14 * worldScale);
enemyBullets.splice(i, 1);
player.takeDamage(5);
damageFlashTimer = 160;
shakeTimer = 120;
updateHealthUI();
if (player.hp <= 0) {
triggerGameOver('Корабль уничтожен');
return;
}
}
}
}

function drawScreenDamage(ctx, width, height, hp, maxHp) {
  if (hp >= maxHp) return;

  const hpRatio = hp / maxHp;
  let damageLevel = 0;

  if (hpRatio <= 0.25) {
    damageLevel = 3;
  } else if (hpRatio <= 0.50) {
    damageLevel = 2;
  } else if (hpRatio <= 0.75) {
    damageLevel = 1;
  }

  if (damageLevel <= 0) return;

  ctx.save();
  const vignette = ctx.createRadialGradient(
    width / 2, height / 2, width * (0.45 - damageLevel * 0.08),
    width / 2, height / 2, Math.max(width, height) * 0.75
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(20, 5, 5, ' + (0.25 + damageLevel * 0.2) + ')');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(220, 240, 255, ' + (0.35 + damageLevel * 0.15) + ')';
  ctx.lineWidth = 1.5 + damageLevel * 0.5;

  if (damageLevel >= 1) {
    drawCrackWeb(ctx, width * 0.14, height * 0.18, width, height, 1);
  }
  if (damageLevel >= 2) {
    drawCrackWeb(ctx, width * 0.84, height * 0.80, width, height, 2);
  }
  if (damageLevel >= 3) {
    drawCrackWeb(ctx, width * 0.45, height * 0.42, width, height, 3);
  }

  ctx.restore();
}


function drawCrackWeb(ctx, cx, cy, width, height, seed) {
const scale = Math.min(width, height) * 0.28;
const dir = (seed % 2 === 0) ? -1 : 1;
const branches = new Array(
{ x1: -0.4, y1: -0.5, x2: -0.9, y2: -0.8 },
{ x1: 0.5, y1: -0.3, x2: 1.1, y2: -0.7 },
{ x1: 0.4, y1: 0.4, x2: 0.9, y2: 0.9 },
{ x1: -0.5, y1: 0.3, x2: -1.0, y2: 0.6 },
{ x1: 0.1, y1: -0.6, x2: -0.2, y2: -1.1 }
);
ctx.beginPath();
for (const b of branches) {
ctx.moveTo(cx, cy);
ctx.lineTo(cx + b.x1 * scale * dir, cy + b.y1 * scale);
ctx.lineTo(cx + b.x2 * scale * dir, cy + b.y2 * scale);
}
ctx.stroke();
ctx.beginPath();
ctx.arc(cx, cy, scale * 0.18, 0.2, 2.4);
ctx.stroke();
ctx.beginPath();
ctx.arc(cx, cy, scale * 0.36, 3.3, 5.6);
ctx.stroke();
}
function drawBottomBanner(ctx, width, height) {
if (bannerTimer <= 0 || bannerLines.length === 0) return;
const alpha = Math.min(1, bannerTimer / 500);
const isPortrait = height > width;
const fontSize = isPortrait
? Math.max(13, Math.min(18, Math.floor(width * 0.042)))
: Math.max(15, Math.min(20, Math.floor(width * 0.022)));
const lineHeight = fontSize * 1.38;
const blockHeight = bannerLines.length * lineHeight + 16;
const bottomMargin = isPortrait ? 78 : 68;
const startY = height - bottomMargin - blockHeight;
ctx.save();
ctx.globalAlpha = alpha;
ctx.font = 'bold ' + fontSize + 'px Segoe UI, sans-serif';
ctx.textAlign = 'center';
let maxTextWidth = 0;
for (const line of bannerLines) {
const w = ctx.measureText(line).width;
if (w > maxTextWidth) maxTextWidth = w;
}
const boxWidth = Math.min(width - 24, maxTextWidth + 32);
const boxX = (width - boxWidth) / 2;
ctx.fillStyle = 'rgba(10, 15, 30, 0.78)';
ctx.strokeStyle = 'rgba(255, 215, 0, 0.65)';
ctx.lineWidth = 1.5;
ctx.fillRect(boxX, startY, boxWidth, blockHeight);
ctx.strokeRect(boxX, startY, boxWidth, blockHeight);
for (let i = 0; i < bannerLines.length; i++) {
ctx.fillStyle = i === 0 ? '#ffd700' : '#ffffff';
ctx.fillText(bannerLines.at(i), width / 2, startY + 8 + fontSize + i * lineHeight, boxWidth - 16);
}
ctx.restore();
}
function gameLoop(timestamp) {
requestAnimationFrame(gameLoop);
if (!lastTime) lastTime = timestamp;
const dt = timestamp - lastTime;
lastTime = timestamp;
ctx.save();
if (shakeTimer > 0) {
shakeTimer = Math.max(0, shakeTimer - dt);
const intensity = (shakeTimer / 220) * 10;
const offsetX = (Math.random() - 0.5) * intensity;
const offsetY = (Math.random() - 0.5) * intensity;
ctx.translate(offsetX, offsetY);
}
ctx.fillStyle = '#000000';
ctx.fillRect(-20, -20, canvas.width + 40, canvas.height + 40);
if (!baseManager.isCombatReady()) {
starfield.update(dt);
}
starfield.draw(ctx);
if (gameState === 'PLAYING') {
const safeDt = Math.min(dt, 50);
const deltaSeconds = safeDt / 1000;
fuel -= deltaSeconds;
updateFuelUI();
if (fuel <= 0) {
fuel = 0;
updateFuelUI();
ctx.restore();
triggerGameOver('Закончилось топливо');
return;
}
if (!baseManager.isCombatReady()) {
distanceParsecs += deltaSeconds;
updateDistanceUI();
baseManager.checkSpawn(distanceParsecs, canvas.width, canvas.height, enemyManager);
}
player.update(dt);
if (!baseManager.isCombatReady()) {
asteroidManager.update(dt, canvas.width, canvas.height);
}
baseManager.update(dt, player, enemyManager, canvas.width, canvas.height);
enemyManager.update(
dt,
distanceParsecs,
player,
canvas.width,
canvas.height,
baseManager.level,
baseManager.isActive()
);
const prevBulletsCount = bulletManager.bullets.length;
bulletManager.update(dt, player);
if (bulletManager.bullets.length > prevBulletsCount) {
audioManager.playLaser();
}
checkPlayerBulletCollisions();
checkPlayerHazards();
explosionManager.update(dt);
asteroidManager.draw(ctx);
baseManager.draw(ctx, worldScale);
enemyManager.draw(ctx);
bulletManager.draw(ctx);
explosionManager.draw(ctx);
player.draw(ctx);
drawScreenDamage(ctx, canvas.width, canvas.height, player.hp, player.maxHp);
if (bannerTimer > 0) {
bannerTimer = Math.max(0, bannerTimer - dt);
drawBottomBanner(ctx, canvas.width, canvas.height);
}
if (damageFlashTimer > 0) {
damageFlashTimer = Math.max(0, damageFlashTimer - dt);
const alpha = (damageFlashTimer / 250) * 0.45;
ctx.fillStyle = 'rgba(255, 0, 0, ' + alpha + ')';
ctx.fillRect(0, 0, canvas.width, canvas.height);
}
} else if (gameState === 'GAMEOVER') {
explosionManager.update(dt);
explosionManager.draw(ctx);
} else if (gameState === 'VICTORY') {
const safeDt = Math.min(dt, 50);
victoryFloatPhase += (safeDt / 16.67) * 0.035;
player.x = canvas.width / 2 + Math.sin(victoryFloatPhase * 0.7) * 26;
player.y = canvas.height * 0.27 + Math.cos(victoryFloatPhase) * 10;
explosionManager.update(dt);
explosionManager.draw(ctx);
player.draw(ctx);
}
ctx.restore();
}


requestAnimationFrame(gameLoop);

