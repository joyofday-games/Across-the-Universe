// Компактный локальный клиент VK Bridge для протокола postMessage ВКонтакте
(function () {
  const callbacks = new Map();
  let reqCounter = 1;

  window.addEventListener('message', function (event) {
    const data = event.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'VKWebAppEvent' && data.data) {
      const reqId = data.data.request_id;
      if (reqId && callbacks.has(reqId)) {
        const handler = callbacks.get(reqId);
        callbacks.delete(reqId);
        if (data.data.error_type || data.data.error_data) {
          handler.reject(data.data);
        } else {
          handler.resolve(data.data);
        }
      }
    }
  });

  window.vkBridge = {
    send: function (method, params) {
      return new Promise(function (resolve, reject) {
        const requestId = 'ttu_' + Date.now() + '_' + (reqCounter++);
        const payload = Object.assign({}, params || {}, { request_id: requestId });
        callbacks.set(requestId, { resolve: resolve, reject: reject });

        try {
          window.parent.postMessage({
            handler: method,
            params: payload,
            type: 'vk-connect',
            webFrameId: window.name || ''
          }, '*');
        } catch (err) {
          callbacks.delete(requestId);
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
