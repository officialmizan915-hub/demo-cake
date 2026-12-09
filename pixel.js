/*
  DEMO CAKE — META PIXEL LOADER
  Loads the official browser Pixel only when a numeric Pixel ID is configured.
  Every page sends PageView. Other events are fired by app.js at user actions.
*/
(function () {
  'use strict';

  var pixelId = String(window.META_PIXEL_ID || '').trim();
  var validPixelId = /^\d{5,20}$/.test(pixelId);

  if (!validPixelId) {
    console.info('[Demo Cake demo] Meta Pixel is not connected. Add your Pixel ID in config.js. Events are not being sent to Meta.');
    window.metaTrack = function (eventName, parameters) {
      console.info('[Meta Pixel demo — not sent]', eventName, parameters || {});
    };
    return;
  }

  /* Official Meta Pixel base-code pattern. */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    t = b.createElement(e);
    t.async = true;
    t.src = v;
    s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');

  window.metaTrack = function (eventName, parameters) {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, parameters || {});
    }
  };
})();
