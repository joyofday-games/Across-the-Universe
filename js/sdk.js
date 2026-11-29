/**
 * ИГРА: «Сквозь вселенную»
 * МОДУЛЬ: js/sdk.js
 * НАЗНАЧЕНИЕ: Единый переходник (адаптер) для рекламы на Яндекс Играх, Пикабу Играх
 *   и локального тестирования в браузере.
 */

class PlatformSDK {
  constructor() {
    this.ysdk = null;
    this.platform = 'TEST';
    this.init();
  }

  async init() {
    // 1. Проверяем, запущена ли игра внутри Яндекс Игр
    if (typeof window.YaGames !== 'undefined') {
      try {
        this.ysdk = await window.YaGames.init();
        this.platform = 'YANDEX';
        if (this.ysdk.features && this.ysdk.features.LoadingAPI) {
          this.ysdk.features.LoadingAPI.ready();
        }
        return;
      } catch (e) {
        console.warn('Ошибка инициализации Яндекс SDK:', e);
      }
    }

    // 2. Проверяем, запущена ли игра внутри Пикабу Игр
    if (typeof window.PikabuSDK !== 'undefined') {
      this.platform = 'PIKABU';
      return;
    }

    // 3. Иначе работаем в локальном тестовом режиме (VS Code Live Server)
    this.platform = 'TEST';
  }

  // Показ рекламы за вознаграждение (Rewarded Video)
  showRewardedAd({ onOpen, onRewarded, onClose }) {
    if (this.platform === 'YANDEX' && this.ysdk) {
      this.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => { if (onOpen) onOpen(); },
          onRewarded: () => { if (onRewarded) onRewarded(); },
          onClose: () => { if (onClose) onClose(); },
          onError: () => { if (onClose) onClose(); }
        }
      });
      return;
    }

    // Локальная имитация рекламы (2 секунды) для проверки на ПК и телефоне
    if (onOpen) onOpen();
    setTimeout(() => {
      if (onRewarded) onRewarded();
      if (onClose) onClose();
    }, 2000);
  }
}

export const platformSDK = new PlatformSDK();
