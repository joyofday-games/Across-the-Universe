/**
 * ИГРА: «Сквозь вселенную» (HTML5 Canvas 2D космический шутер)
 * МОДУЛЬ: js/ships.js
 * НАЗНАЧЕНИЕ: Система прокачки (обвесов) основного корабля игрока в Ангаре.
 *   Поддерживает 4 ветки улучшений за золотые самородки:
 *   1. armor    — максимальная броня корпуса (100 -> 200 HP, шаг +25).
 *   2. fuelTank — объём топливного бака (100 -> 300 ед., шаг +50).
 *   3. range    — дальность лазерного выстрела (135 -> 315 px, шаг +45).
 *   4. cannons  — количество пушек (1 -> 4 ствола). Каждая новая пушка увеличивает
 *                 габариты и хитбокс корабля (плата за огневую мощь).
 */

export const UPGRADES_CATALOG = new Array(
  {
    id: 'armor',
    name: 'Усиление брони',
    description: 'Увеличивает максимальную прочность корпуса на +25 единиц (до 200 HP).',
    maxLevel: 5,
    prices: new Array(25, 45, 75, 115)
  },
  {
    id: 'fuelTank',
    name: 'Топливный бак',
    description: 'Увеличивает объём топливного бака (от 50 до 200 ед.)',
    maxLevel: 5,
    prices: new Array(20, 40, 65, 100)
  },
  {
    id: 'range',
    name: 'Длина выстрела',
    description: 'Увеличивает дальность стрельбы.',
    maxLevel: 5,
    prices: new Array(25, 50, 85, 130)
  },
  {
    id: 'cannons',
    name: 'Орудийные пилоны',
    description: 'Добавляет +1 пушку на борт (до 4 стволов), но увеличивает размеры корабля.',
    maxLevel: 4,
    prices: new Array(50, 105, 190)
  }
);


export class HangarManager {
  constructor() {
    const saved = localStorage.getItem('ttu_ship_upgrades_v2');
    const parsed = saved ? JSON.parse(saved) : null;

    this.levels = {
      armor: (parsed && parsed.armor) ? parsed.armor : 1,
      fuelTank: (parsed && parsed.fuelTank) ? parsed.fuelTank : 1,
      range: (parsed && parsed.range) ? parsed.range : 1,
      cannons: (parsed && parsed.cannons) ? parsed.cannons : 1
    };
  }

  save() {
    localStorage.setItem('ttu_ship_upgrades_v2', JSON.stringify(this.levels));
  }

  
  // Подсчёт 50% от всего золота, потраченного на текущие улучшения
  getRefundAmount() {
    let totalSpent = 0;
    for (const cfg of UPGRADES_CATALOG) {
      const currentLvl = this.getLevel(cfg.id);
      for (let i = 0; i < currentLvl - 1; i++) {
        totalSpent += cfg.prices[i] || 0;
      }
    }
    return Math.floor(totalSpent * 0.5);
  }

  // Продажа всех обвесов: сброс до 1-го уровня и возврат 50% потраченного золота
  sellAllUpgrades() {
    const refund = this.getRefundAmount();
    this.levels = {
      armor: 1,
      fuelTank: 1,
      range: 1,
      cannons: 1
    };
    this.save();
    return refund;
  }



  getLevel(upgradeId) {
    return this.levels[upgradeId] || 1;
  }

  getNextPrice(upgradeId) {
    const cfg = UPGRADES_CATALOG.find((u) => u.id === upgradeId);
    if (!cfg) return null;
    const currentLevel = this.getLevel(upgradeId);
    if (currentLevel >= cfg.maxLevel) return null;
    return cfg.prices[currentLevel - 1];
  }

  buyUpgrade(upgradeId, currentGold) {
    const price = this.getNextPrice(upgradeId);
    if (price === null || currentGold < price) {
      return { success: false, newGold: currentGold };
    }

    this.levels[upgradeId] += 1;
    this.save();
    return { success: true, newGold: currentGold - price };
  }

  // Расчёт итоговых характеристик корабля с учётом всех купленных обвесов
  getComputedStats() {
    const armorLvl = this.getLevel('armor');
    const fuelLvl = this.getLevel('fuelTank');
    const rangeLvl = this.getLevel('range');
    const cannonsLvl = this.getLevel('cannons');

    const sizeStep = cannonsLvl - 1;

    return {
      maxHp: 100 + (armorLvl - 1) * 25,
      maxFuel: Math.round(50 + (fuelLvl - 1) * 37.5),
      shotRange: 135 + (rangeLvl - 1) * 45,
      cannons: cannonsLvl,
      width: 66 + sizeStep * 15,
      height: 42 + sizeStep * 5,
      hitRadius: 23 + sizeStep * 4
    };

  }
}
