/**
 * ИГРА: «Сквозь вселенную»
 * МОДУЛЬ: js/sdk.js
 * НАЗНАЧЕНИЕ: Единый переходник (адаптер) для рекламы на Яндекс Играх, Пикабу Играх
 *   и локального тестирования в браузере.
 */

class PlatformSDK {
  constructor() {
    this.ysdk = null;
    this.pkbSdk = null;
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
    if (typeof window.PkbSDK !== 'undefined') {
      try {
        this.pkbSdk = await window.PkbSDK.init();
        this.platform = 'PIKABU';
        if (typeof this.pkbSdk.gameStarted === 'function') {
          this.pkbSdk.gameStarted();
        }
        return;
      } catch (e) {
        console.warn('Ошибка инициализации Пикабу SDK:', e);
      }
    }

    // 3. Иначе работаем в локальном тестовом режиме
    this.platform = 'TEST';
  }

  // Показ рекламы за вознаграждение (Rewarded Video)
  async showRewardedAd({ onOpen, onRewarded, onClose, onError }) {
    // Если Пикабу SDK загрузился позже старта игры — инициализируем его прямо перед показом
    if (this.platform === 'TEST' && typeof window.PkbSDK !== 'undefined') {
      try {
        this.pkbSdk = await window.PkbSDK.init();
        this.platform = 'PIKABU';
      } catch (e) {
        console.warn('Ошибка отложенной инициализации Пикабу SDK:', e);
      }
    }

    // Вариант А: Яндекс Игры
    if (this.platform === 'YANDEX' && this.ysdk) {
      this.ysdk.adv.showRewardedVideo({
        callbacks: {
          onOpen: () => { if (onOpen) onOpen(); },
          onRewarded: () => { if (onRewarded) onRewarded(); },
          onClose: () => { if (onClose) onClose(); },
          onError: (e) => {
            if (onError) onError(e);
            if (onClose) onClose();
          }
        }
      });
      return;
    }

    // Вариант Б: Пикабу Игры
    if (this.platform === 'PIKABU' && this.pkbSdk && this.pkbSdk.ads && this.pkbSdk.ads.rewarded) {
      try {
        const canShow = await this.pkbSdk.ads.rewarded.canShow();
        if (!canShow) {
          if (onError) onError('NOT_AVAILABLE');
          if (onClose) onClose();
          return;
        }
        if (onOpen) onOpen();
        const result = await this.pkbSdk.ads.rewarded.show();
        if (result && result.reward) {
          if (onRewarded) onRewarded();
        }
      } catch (e) {
        console.warn('Ошибка показа рекламы Пикабу:', e);
        if (onError) onError(e);
      } finally {
        if (onClose) onClose();
      }
      return;
    }

    // Вариант В: Если рекламный SDK площадки недоступен — награду не выдаём
    console.log('[SDK] Рекламный ролик сейчас недоступен');
    if (onError) onError('NO_SDK');
    if (onClose) onClose();
  }
}

export const platformSDK = new PlatformSDK();
