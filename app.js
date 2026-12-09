/*
  DEMO CAKE — DEMO STORE LOGIC
  Cart and fake order data stay in this browser only. No backend is used.
  No name, email, address, or other form field is passed to Meta.
*/
(function () {
  'use strict';

  var CART_KEY = 'crumbCoDemoCart_v1';
  var ORDER_KEY = 'crumbCoDemoPendingOrder_v1';
  var products = {
    'midnight-chocolate': {
      id: 'cake_midnight_chocolate', slug: 'midnight-chocolate', name: 'Midnight Chocolate',
      description: 'A deeply satisfying chocolate sponge layered with silky chocolate ganache. Rich, balanced, and made for the good kind of late nights.',
      price: 1850, tag: 'THE CROWD FAVOURITE',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=1200&q=85',
      alt: 'Elegant layered chocolate cake with smooth frosting'
    },
    'strawberry-cloud': {
      id: 'cake_strawberry_cloud', slug: 'strawberry-cloud', name: 'Strawberry Cloud',
      description: 'Soft vanilla sponge meets light berry cream for a cake that feels like a lovely afternoon. Delicate, bright, and not too sweet.',
      price: 2100, tag: 'A LITTLE ROMANCE',
      image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=1200&q=85',
      alt: 'Strawberry cream celebration cake'
    },
    'lemon-sunshine': {
      id: 'cake_lemon_sunshine', slug: 'lemon-sunshine', name: 'Lemon Sunshine',
      description: 'A tender buttery crumb with a lively citrus glaze. A little zing, a little sweetness, and plenty of reasons to smile.',
      price: 1650, tag: 'A BRIGHT IDEA',
      image: 'https://images.unsplash.com/photo-1519915028121-7d3463d20b13?auto=format&fit=crop&w=1200&q=85',
      alt: 'Bright lemon cake with delicate decoration'
    }
  };

  function safeParse(value, fallback) {
    try { return value ? JSON.parse(value) : fallback; } catch (error) { return fallback; }
  }

  function getCart() {
    var cart = safeParse(localStorage.getItem(CART_KEY), []);
    return Array.isArray(cart) ? cart.filter(function (item) {
      return item && products[item.slug] && Number.isInteger(item.quantity) && item.quantity > 0;
    }) : [];
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCounts();
  }

  function money(amount) {
    return '৳' + Number(amount || 0).toLocaleString('en-BD');
  }

  function cartQuantity(cart) {
    return cart.reduce(function (sum, item) { return sum + item.quantity; }, 0);
  }

  function cartTotal(cart) {
    return cart.reduce(function (sum, item) {
      return sum + products[item.slug].price * item.quantity;
    }, 0);
  }

  function eventContents(cart) {
    return cart.map(function (item) {
      var product = products[item.slug];
      return { id: product.id, quantity: item.quantity, item_price: product.price };
    });
  }

  function updateCartCounts() {
    var count = cartQuantity(getCart());
    document.querySelectorAll('[data-cart-count]').forEach(function (node) {
      node.textContent = String(count);
    });
  }

  function addToCart(slug) {
    var product = products[slug];
    if (!product) return;
    var cart = getCart();
    var existing = cart.find(function (item) { return item.slug === slug; });
    if (existing) existing.quantity += 1;
    else cart.push({ slug: slug, quantity: 1 });
    saveCart(cart);

    if (typeof window.metaTrack === 'function') {
      window.metaTrack('AddToCart', {
        content_ids: [product.id],
        content_type: 'product',
        contents: [{ id: product.id, quantity: 1, item_price: product.price }],
        value: product.price,
        currency: 'BDT'
      });
    }

    var feedback = document.getElementById('product-feedback');
    if (feedback) feedback.textContent = product.name + ' added to your bag.';
    var button = document.getElementById('add-to-cart');
    if (button) {
      button.innerHTML = 'Added to bag ✓';
      window.setTimeout(function () { button.innerHTML = 'Add to bag <span aria-hidden="true">↗</span>'; }, 1400);
    }
  }

  function renderProduct() {
    var slug = new URLSearchParams(window.location.search).get('product') || 'midnight-chocolate';
    var product = products[slug] || products['midnight-chocolate'];
    document.title = product.name + ' — Demo Cake';
    var fields = {
      'product-name': product.name,
      'product-description': product.description,
      'product-price': money(product.price),
      'product-tag': product.tag,
      'breadcrumb-product': product.name
    };
    Object.keys(fields).forEach(function (id) {
      var element = document.getElementById(id);
      if (element) element.textContent = fields[id];
    });
    var image = document.getElementById('product-image');
    if (image) { image.src = product.image; image.alt = product.alt; }

    if (typeof window.metaTrack === 'function') {
      window.metaTrack('ViewContent', {
        content_ids: [product.id],
        content_type: 'product',
        content_name: product.name,
        value: product.price,
        currency: 'BDT'
      });
    }

    var addButton = document.getElementById('add-to-cart');
    if (addButton) addButton.addEventListener('click', function () { addToCart(product.slug); });
  }

  function renderCart() {
    var cart = getCart();
    var list = document.getElementById('cart-items');
    var empty = document.getElementById('empty-cart');
    var checkoutButton = document.getElementById('checkout-button');
    if (!list) return;

    list.innerHTML = '';
    if (!cart.length) {
      if (empty) empty.hidden = false;
      if (checkoutButton) checkoutButton.disabled = true;
    } else {
      if (empty) empty.hidden = true;
      cart.forEach(function (item) {
        var product = products[item.slug];
        var row = document.createElement('article');
        row.className = 'cart-item';
        row.innerHTML = '<img src="' + product.image + '" alt="' + product.alt + '">' +
          '<div class="cart-item-info"><p class="eyebrow">' + product.tag + '</p><h2>' + product.name + '</h2><span>' + money(product.price) + '</span>' +
          '<div class="quantity-control"><button type="button" data-action="decrease" data-slug="' + item.slug + '" aria-label="Decrease quantity">−</button><span>' + item.quantity + '</span><button type="button" data-action="increase" data-slug="' + item.slug + '" aria-label="Increase quantity">+</button><button class="remove-link" type="button" data-action="remove" data-slug="' + item.slug + '">Remove</button></div></div>' +
          '<strong class="cart-item-total">' + money(product.price * item.quantity) + '</strong>';
        list.appendChild(row);
      });
      if (checkoutButton) checkoutButton.disabled = false;
    }

    var total = cartTotal(cart);
    var subtotal = document.getElementById('cart-subtotal');
    var totalNode = document.getElementById('cart-total');
    if (subtotal) subtotal.textContent = money(total);
    if (totalNode) totalNode.textContent = money(total);
  }

  function renderCheckout() {
    var cart = getCart();
    if (!cart.length) {
      window.location.replace('cart.html');
      return;
    }
    var items = document.getElementById('checkout-items');
    if (items) {
      items.innerHTML = '';
      cart.forEach(function (item) {
        var product = products[item.slug];
        var row = document.createElement('div');
        row.className = 'checkout-item';
        row.innerHTML = '<span>' + product.name + ' <b>× ' + item.quantity + '</b></span><strong>' + money(product.price * item.quantity) + '</strong>';
        items.appendChild(row);
      });
    }
    var total = money(cartTotal(cart));
    var subtotal = document.getElementById('checkout-subtotal');
    var totalNode = document.getElementById('checkout-total');
    if (subtotal) subtotal.textContent = total;
    if (totalNode) totalNode.textContent = total;
  }

  function beginCheckout() {
    var cart = getCart();
    if (!cart.length) return;
    if (typeof window.metaTrack === 'function') {
      window.metaTrack('InitiateCheckout', {
        content_ids: cart.map(function (item) { return products[item.slug].id; }),
        contents: eventContents(cart),
        num_items: cartQuantity(cart),
        value: cartTotal(cart),
        currency: 'BDT'
      });
    }
    var button = document.getElementById('checkout-button');
    if (button) { button.disabled = true; button.textContent = 'Opening checkout…'; }
    window.setTimeout(function () { window.location.href = 'checkout.html'; }, 300);
  }

  function submitCheckout(event) {
    event.preventDefault();
    var cart = getCart();
    if (!cart.length) { window.location.href = 'cart.html'; return; }
    var form = event.currentTarget;
    if (!form.reportValidity()) return;

    /* Do not save or send the entered name, email, address, or postcode. */
    var order = {
      reference: 'CRUMB-' + Date.now().toString().slice(-8),
      items: cart,
      value: cartTotal(cart),
      quantity: cartQuantity(cart),
      createdAt: new Date().toISOString(),
      purchaseTracked: false
    };
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    window.location.href = 'thank-you.html';
  }

  function renderConfirmation() {
    var order = safeParse(sessionStorage.getItem(ORDER_KEY), null);
    var refNode = document.getElementById('order-reference');
    var list = document.getElementById('confirmation-order');
    var totalNode = document.getElementById('confirmation-total');
    var status = document.getElementById('purchase-status');
    if (!order || !Array.isArray(order.items)) {
      if (refNode) refNode.textContent = 'NO ACTIVE DEMO ORDER';
      if (status) status.textContent = 'You reached this page without placing a demo order. Go back to the collection to try the flow.';
      if (list) list.innerHTML = '<p class="confirmation-empty">No demo order is attached to this visit.</p>';
      if (totalNode) totalNode.textContent = money(0);
      return;
    }

    if (refNode) refNode.textContent = order.reference;
    if (totalNode) totalNode.textContent = money(order.value);
    if (list) {
      list.innerHTML = '';
      order.items.forEach(function (item) {
        var product = products[item.slug];
        if (!product) return;
        var row = document.createElement('div');
        row.className = 'confirmation-item';
        row.innerHTML = '<span>' + product.name + ' <b>× ' + item.quantity + '</b></span><strong>' + money(product.price * item.quantity) + '</strong>';
        list.appendChild(row);
      });
    }

    if (!order.purchaseTracked) {
      if (typeof window.metaTrack === 'function') {
        window.metaTrack('Purchase', {
          content_ids: order.items.map(function (item) { return products[item.slug].id; }),
          content_type: 'product',
          contents: eventContents(order.items),
          num_items: order.quantity,
          value: order.value,
          currency: 'BDT'
        });
      }
      order.purchaseTracked = true;
      sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
      if (status) status.textContent = 'Demo Purchase event triggered on this confirmation page (if your Meta Pixel is connected). No payment was taken.';
    } else if (status) {
      status.textContent = 'This order confirmation was already viewed in this browser session. Purchase will not fire again on refresh.';
    }

    saveCart([]);
  }

  function bindLeadForm() {
    var form = document.getElementById('lead-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (typeof window.metaTrack === 'function') {
        window.metaTrack('Lead', { content_name: 'Demo Cake demo newsletter signup' });
      }
      var feedback = document.getElementById('lead-feedback');
      if (feedback) feedback.textContent = 'Lovely. Your demo Lead event has been triggered. Nothing was saved or submitted.';
      form.reset();
    });
  }

  function bindCartActions() {
    var list = document.getElementById('cart-items');
    if (list) {
      list.addEventListener('click', function (event) {
        var button = event.target.closest('button[data-action]');
        if (!button) return;
        var action = button.getAttribute('data-action');
        var slug = button.getAttribute('data-slug');
        var cart = getCart();
        var item = cart.find(function (entry) { return entry.slug === slug; });
        if (!item) return;
        if (action === 'increase') item.quantity += 1;
        if (action === 'decrease') item.quantity -= 1;
        if (action === 'remove' || item.quantity <= 0) cart = cart.filter(function (entry) { return entry.slug !== slug; });
        saveCart(cart);
        renderCart();
      });
    }
    var checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) checkoutButton.addEventListener('click', beginCheckout);
  }

  function bindCheckoutForm() {
    var form = document.getElementById('checkout-form');
    if (form) form.addEventListener('submit', submitCheckout);
  }

  function bindResetButton() {
    var button = document.getElementById('reset-demo');
    if (!button) return;
    button.addEventListener('click', function () {
      saveCart([]);
      sessionStorage.removeItem(ORDER_KEY);
      window.location.href = 'index.html';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateCartCounts();
    var page = document.body.getAttribute('data-page');
    if (page === 'product') renderProduct();
    if (page === 'cart') { renderCart(); bindCartActions(); }
    if (page === 'checkout') { renderCheckout(); bindCheckoutForm(); }
    if (page === 'thank-you') { renderConfirmation(); bindResetButton(); }
    if (page === 'home') bindLeadForm();
  });
})();
