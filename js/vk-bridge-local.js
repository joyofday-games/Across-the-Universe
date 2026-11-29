// Локальный клиент VK Bridge для протокола postMessage ВКонтакте
(function () {
  const callbacks = new Map();
  let lastAdCallback = null;
  let reqCounter = 1;

  window.addEventListener('message', function (event) {
    const raw = event.data;
    if (!raw || typeof raw !== 'object') return;

    // ВКонтакте присылает события либо напрямую (raw.type = 'VKWebApp...Result'),
    // либо внутри обёртки raw.type = 'VKWebAppEvent'
    const eventType = raw.type === 'VKWebAppEvent' && raw.data ? raw.data.type : raw.type;
    const payload = raw.type === 'VKWebAppEvent' && raw.data ? (raw.data.data || raw.data) : raw.data;

    if (!eventType || !eventType.startsWith('VKWebApp')) return;

    const isFailed = eventType.endsWith('Failed') || (payload && (payload.error_type || payload.error_data));
    const reqId = payload && payload.request_id;

    // 1. Ответ с точным request_id
    if (reqId && callbacks.has(reqId)) {
      const handler = callbacks.get(reqId);
      callbacks.delete(reqId);
      if (lastAdCallback === handler) lastAdCallback = null;

      if (isFailed) handler.reject(payload || raw);
      else handler.resolve(payload || { result: true });
      return;
    }

    // 2. Ответ на рекламу (если ВК прислал его без request_id)
    if (lastAdCallback && (eventType === 'VKWebAppShowNativeAdsResult' || eventType === 'VKWebAppShowNativeAdsFailed')) {
      const handler = lastAdCallback;
      lastAdCallback = null;
      if (isFailed) handler.reject(payload || raw);
      else handler.resolve(payload || { result: true });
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
