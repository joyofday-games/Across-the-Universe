// Компактный локальный клиент VK Bridge для протокола postMessage ВКонтакте
(function () {
  const callbacks = new Map();
  let lastAdCallback = null;
  let reqCounter = 1;

  window.addEventListener('message', function (event) {
    const data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.type === 'VKWebAppEvent' && data.data) {
      const payload = data.data;
      const reqId = payload.request_id;

      // 1. Стандартный ответ с request_id
      if (reqId && callbacks.has(reqId)) {
        const handler = callbacks.get(reqId);
        callbacks.delete(reqId);
        if (lastAdCallback === handler) lastAdCallback = null;

        if (payload.error_type || payload.error_data) {
          handler.reject(payload);
        } else {
          handler.resolve(payload);
        }
        return;
      }

      // 2. Ответ на показ рекламы, если ВК прислал его без request_id
      if (lastAdCallback && (data.handler === 'VKWebAppShowNativeAdsResult' || data.handler === 'VKWebAppShowNativeAdsFailed' || typeof payload.result !== 'undefined' || payload.error_type)) {
        const handler = lastAdCallback;
        lastAdCallback = null;
        if (payload.error_type || payload.error_data || data.handler === 'VKWebAppShowNativeAdsFailed') {
          handler.reject(payload);
        } else {
          handler.resolve(payload);
        }
      }
    }
  });

  window.vkBridge = {
    send: function (method, params) {
      return new Promise(function (resolve, reject) {
        const requestId = 'ttu_' + Date.now() + '_' + (reqCounter++);
        const payload = Object.assign({}, params || {}, { request_id: requestId });
        const handler = { resolve: resolve, reject: reject };
        callbacks.set(requestId, handler);

        if (method === 'VKWebAppShowNativeAds') {
          lastAdCallback = handler;
        }

        try {
          window.parent.postMessage({
            handler: method,
            params: payload,
            type: 'vk-connect',
            webFrameId: window.name || ''
          }, '*');
        } catch (err) {
          callbacks.delete(requestId);
          if (lastAdCallback === handler) lastAdCallback = null;
          reject(err);
        }

        if (method === 'VKWebAppInit') {
          setTimeout(function () {
            if (callbacks.has(requestId)) {
              callbacks.delete(requestId);
              resolve({ result: true });
            }
          }, 500);
        }
      });
    }
  };

  window.vkBridge.send('VKWebAppInit').catch(function () {});
})();
