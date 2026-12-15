/**
 * MathsWins Auth Module
 * Include on any page: <script src="/auth/mw-auth.js"></script>
 *
 * Draws the top bar (the site menu, Sign in or My account) and the sign-in pop-up.
 * Gates purchases behind login — buy buttons become "Sign in to purchase".
 * Manages session JWT + localStorage access flags.
 * Decides all course access: mwAuth.canOpen(slug, moduleNumber), from the
 * ladder table in /assets/pricing.js (load pricing.js first).
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------------------------

  var API_BASE = 'https://api.mathswins.co.uk';
  var GOOGLE_CLIENT_ID = '1089996130721-h164od8sb2hag3l5dp6ef73vclsb24v7.apps.googleusercontent.com';
  var SESSION_KEY = 'mw_session';
  var USER_KEY = 'mw_user';

  // Allow override via script tag data attribute
  var scriptTag = document.currentScript;
  if (scriptTag) {
    if (scriptTag.dataset.api) API_BASE = scriptTag.dataset.api;
    if (scriptTag.dataset.googleClientId) GOOGLE_CLIENT_ID = scriptTag.dataset.googleClientId;
  }

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------

  var currentUser = null;
  var listeners = [];
  var gisLoaded = false;

  // ---------------------------------------------------------------------------
  // localStorage helpers
  // ---------------------------------------------------------------------------

  function getSession() {
    try { return localStorage.getItem(SESSION_KEY) || null; } catch (e) { return null; }
  }

  function setSession(token) {
    try { localStorage.setItem(SESSION_KEY, token); } catch (e) { /* ignore */ }
  }

  function clearSession() {
    try {
      localStorage.removeItem('mw_resume');   // the "carry on where you left off" note written by /assets/lesson.js
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) { /* ignore */ }
  }

  function getCachedUser() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function setCachedUser(user) {
    try { localStorage.setItem(USER_KEY, JSON.stringify(user)); } catch (e) { /* ignore */ }
  }

  // ---------------------------------------------------------------------------
  // Purchase flags
  // ---------------------------------------------------------------------------

  // Purchase flags (mw_premium, mw_access_<slug>) are a copy of the Worker's
  // verified list for the signed-in user. They are replaced, never added to,
  // from every fresh Worker response, so nothing an older page version or
  // another account left behind survives. canOpen() ignores them when signed out.
  function isPurchaseKey(k) {
    return k === 'mw_premium' || (typeof k === 'string' && k.indexOf('mw_access_') === 0);
  }

  function replacePurchases(products, premium) {
    if (!products || !Array.isArray(products)) return;
    clearPurchaseFlags();
    if (premium) {
      try { localStorage.setItem('mw_premium', 'true'); } catch (e) { /* ignore */ }
    }
    products.forEach(function (p) {
      try {
        if (p && typeof p === 'object' && isPurchaseKey(p.key)) {
          localStorage.setItem(p.key, p.value || 'true');
        }
      } catch (e) { /* ignore */ }
    });
  }

  function clearPurchaseFlags() {
    try {
      localStorage.removeItem('mw_premium');
      localStorage.removeItem('mw_access_all');
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('mw_access_') === 0) keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) { /* ignore */ }
  }

  // ---------------------------------------------------------------------------
  // Access — the one place that decides what a user can open
  // ---------------------------------------------------------------------------

  function getFlag(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }

  // Signed in = a session token and a user. Flags alone prove nothing.
  function hasSession() {
    return !!currentUser && !!getSession();
  }

  // The course's ladder from /assets/pricing.js: stored flag value -> highest
  // module it opens. null if pricing.js isn't loaded or the slug is unknown.
  function unlocksFor(slug) {
    var MP = window.MW_PRICES;
    return MP && typeof MP.unlocks === 'function' ? MP.unlocks(slug) : null;
  }

  // The tier the signed-in user holds for a course, or null. Only a value
  // that is in the course's ladder counts ('granted', an unknown tier and
  // mw_access_all all count as nothing).
  function ownedTier(slug) {
    if (!hasSession()) return null;
    var ladder = unlocksFor(slug);
    var value = getFlag('mw_access_' + slug);
    if (!ladder || value === null || !Object.prototype.hasOwnProperty.call(ladder, value)) return null;
    return value;
  }

  // Can the user open module n (1-based) of a course? Module 1 is free.
  function canOpen(slug, n) {
    n = Number(n);
    if (n === 1) return true;
    if (!(n > 1) || Math.floor(n) !== n) return false;
    if (!hasSession()) return false;
    if (getFlag('mw_premium') === 'true') return true;
    var tier = ownedTier(slug);
    return tier !== null && n <= unlocksFor(slug)[tier];
  }

  // What the signed-in user holds for a course, for display: 'premium', the
  // tier name (basic/advanced/master/pro), 'full' for a single-tier course,
  // or null. Same rules as canOpen: nothing when signed out, and only a
  // value in the course's ladder counts.
  function getTier(slug) {
    if (!hasSession()) return null;
    if (getFlag('mw_premium') === 'true') return 'premium';
    var tier = ownedTier(slug);
    if (tier === null) return null;
    return tier === 'true' ? 'full' : tier;
  }

  // Full access: the user can open the course's last module.
  function hasAccess(slug) {
    var MP = window.MW_PRICES;
    var course = MP && typeof MP.course === 'function' ? MP.course(slug) : null;
    if (!course) return hasSession() && getFlag('mw_premium') === 'true';
    return canOpen(slug, course.modules);
  }

  // Lock or unlock every module card (.mc[data-module="N"]) on a course page.
  function applyModuleLocks() {
    var slug = getPageSlug();
    if (!slug) return;
    var cards = document.querySelectorAll('.mc[data-module]');
    for (var i = 0; i < cards.length; i++) {
      var n = parseInt(cards[i].getAttribute('data-module'), 10);
      if (canOpen(slug, n)) cards[i].classList.remove('locked');
      else cards[i].classList.add('locked');
    }
  }

  // ---------------------------------------------------------------------------
  // API calls
  // ---------------------------------------------------------------------------

  // A failed call rejects with err.status = the HTTP status (absent for a
  // network error). Only a 401 means "this session is invalid"; anything else
  // (network, 5xx, 503 from a Stripe outage) is transient. See isAuthFailure.
  function checkResponse(r) {
    if (!r.ok) {
      var err = new Error('API error ' + r.status);
      err.status = r.status;
      throw err;
    }
    return r.json();
  }

  function isAuthFailure(err) {
    return !!err && err.status === 401;
  }

  // The one place a failed API call may sign the user out: on a 401 only.
  // Returns true if it signed out. Purchase flags are left as they are.
  function endSessionIfUnauthorised(err, context) {
    if (isAuthFailure(err)) {
      clearSession();
      currentUser = null;
      notifyListeners();
      updateUI();
      return true;
    }
    console.warn('[mw-auth] ' + context + ' failed; keeping the session:', err);
    return false;
  }

  function apiPost(path, body, token) {
    var headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(API_BASE + path, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify(body),
    }).then(checkResponse);
  }

  function apiGet(path, token) {
    var headers = {};
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(API_BASE + path, {
      method: 'GET',
      headers: headers,
    }).then(checkResponse);
  }

  // ---------------------------------------------------------------------------
  // Auth state management
  // ---------------------------------------------------------------------------

  function notifyListeners() {
    listeners.forEach(function (fn) {
      try { fn(currentUser); } catch (e) { console.error('[mw-auth] listener error:', e); }
    });
  }

  function setUser(user) {
    currentUser = user;
    if (user) setCachedUser(user);
    notifyListeners();
    updateUI();
  }

  // The one place a sign-in response becomes a session: used by Google
  // sign-in (/auth/google) and the magic-link restore page (/verify), which
  // return the same shape { ok, session, user, products, premium }.
  // name and picture may be empty (magic-link users); the UI falls back to
  // the email and an initial.
  function setSessionFromResponse(data) {
    if (!data || !data.ok || !data.session || !data.user || !data.user.email) {
      throw new Error((data && data.error) || 'Auth failed');
    }
    setSession(data.session);
    replacePurchases(data.products, data.premium);
    setUser({
      email: data.user.email,
      name: data.user.name || '',
      picture: data.user.picture || '',
      products: data.products,
      premium: data.premium,
    });
  }

  // ---------------------------------------------------------------------------
  // Google Sign-In callback
  // ---------------------------------------------------------------------------

  function handleGoogleCredential(response) {
    closeSignIn();
    // Show loading state in the bar
    var bar = document.getElementById('mw-auth-bar');
    if (bar) {
      var inner = bar.querySelector('.mw-auth-inner');
      if (inner) inner.textContent = 'Signing in\u2026';
    }

    apiPost('/auth/google', { credential: response.credential })
      .then(function (data) {
        setSessionFromResponse(data);
        window.location.reload();
      })
      .catch(function (err) {
        console.error('[mw-auth] Google sign-in failed:', err);
        updateUI();
      });
  }

  window.mwAuthGoogleCallback = handleGoogleCredential;

  // ---------------------------------------------------------------------------
  // Session restoration
  // ---------------------------------------------------------------------------

  function restoreSession() {
    var token = getSession();
    var cached = getCachedUser();

    if (cached) {
      currentUser = cached;
      updateUI();
    }

    if (!token) return;

    apiGet('/auth/session', token)
      .then(function (data) {
        if (!data.ok) throw new Error('Session check returned ok:false');
        // A stale answer is the Worker's fallback during a Stripe outage, not
        // a verified list: keep the flags as they are.
        if (data.stale) console.warn('[mw-auth] purchase lookup unavailable; using last-known purchases');
        else replacePurchases(data.products, data.premium);
        setUser({
          email: data.user.email,
          name: data.user.name,
          picture: data.user.picture,
          products: data.products,
          premium: data.premium,
        });
      })
      .catch(function (err) {
        endSessionIfUnauthorised(err, 'session check');
      });
  }

  // ---------------------------------------------------------------------------
  // Sign out
  // ---------------------------------------------------------------------------

  function signOut() {
    clearSession();
    clearPurchaseFlags();
    currentUser = null;
    notifyListeners();
    window.location.reload();
  }

  // ---------------------------------------------------------------------------
  // Carry on where you left off
  // A lesson page calls noteModule() when a signed-in visitor has a module open;
  // the note (course, module number, title) stays in this browser as mw_resume
  // and is removed with the session. lastModule() gives it back only if it
  // names a real module that is still open to the visitor.
  // ---------------------------------------------------------------------------

  function noteModule(slug, n, title) {
    if (!currentUser || !canOpen(slug, n)) return;
    try {
      localStorage.setItem('mw_resume', JSON.stringify({ course: String(slug), module: Number(n), title: String(title || '').slice(0, 120) }));
    } catch (e) { /* ignore */ }
  }

  function lastModule() {
    if (!currentUser) return null;
    var note = null;
    try { note = JSON.parse(localStorage.getItem('mw_resume') || 'null'); } catch (e) { return null; }
    if (!note || typeof note.course !== 'string') return null;
    var MP = window.MW_PRICES;
    var course = MP && MP.course ? MP.course(note.course) : null;
    var n = Number(note.module);
    if (!course || n !== Math.floor(n) || n < 1 || n > course.modules || !canOpen(course.slug, n)) return null;
    return { course: course.slug, module: n, title: typeof note.title === 'string' ? note.title.slice(0, 120) : '' };
  }

  // ---------------------------------------------------------------------------
  // Refresh purchases
  // ---------------------------------------------------------------------------

  function refreshPurchases() {
    var token = getSession();
    if (!token) return Promise.reject(new Error('Not signed in'));

    return apiPost('/auth/refresh-purchases', {}, token)
      .then(function (data) {
        if (!data.ok) throw new Error(data.error || 'Refresh failed');
        setSession(data.session);
        replacePurchases(data.products, data.premium);
        if (currentUser) {
          currentUser.products = data.products;
          currentUser.premium = data.premium;
          setCachedUser(currentUser);
        }
        applyModuleLocks();
        updateBuySection();
        notifyListeners();
        return data;
      }, function (err) {
        endSessionIfUnauthorised(err, 'purchase refresh');
        throw err;
      });
  }

  // ---------------------------------------------------------------------------
  // UI: the top bar and the sign-in pop-up. Their styles are in
  // /assets/four-signs.css (#mw-auth-bar, #mw-signin), not here.
  // ---------------------------------------------------------------------------

  var NAV = [
    { href: '/#games', sign: '+', text: 'Games', match: /^\/games\// },
    { href: '/academy/', sign: '×', text: 'Academy', match: /^\/academy\// },
    { href: '/everyday/', sign: '÷', text: 'Everyday', match: /^\/everyday\// },
    { href: '/tools/', sign: '−', text: 'Tools', match: /^\/tools\// },
    { href: '/learn/', sign: '=', text: 'Learn', match: /^\/learn\// },
    { href: '/about/', sign: '', text: 'About', match: /^\/about\// }
  ];

  function createAuthBar() {
    if (document.getElementById('mw-auth-bar')) return;

    var bar = document.createElement('header');
    bar.id = 'mw-auth-bar';
    var path = window.location.pathname;
    bar.innerHTML =
      '<a href="/" class="mw-auth-brand"><img src="/assets/mathswins-wordmark.svg" alt="MathsWins" width="133" height="24"></a>' +
      '<nav aria-label="Main navigation">' +
        NAV.map(function (n) {
          return '<a href="' + n.href + '"' + (n.match.test(path) ? ' aria-current="true"' : '') + '>' +
            (n.sign ? '<span class="mw-sign" aria-hidden="true">' + n.sign + '</span>' : '') + n.text + '</a>';
        }).join('') +
        '<span class="mw-auth-inner"></span>' +
      '</nav>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // The sign-in pop-up: Google's own button (its rules require it, with its
  // logo), and the emailed link for someone who has already bought. It opens
  // over whatever page the visitor is on. The emailed link is the same request
  // the /restore/ page makes, so it reaches only an address with purchases.
  function createSignInDialog() {
    var dialog = document.getElementById('mw-signin');
    if (dialog) return dialog;
    dialog = document.createElement('dialog');
    dialog.id = 'mw-signin';
    dialog.setAttribute('aria-labelledby', 'mw-signin-title');
    dialog.innerHTML =
      '<div class="mw-si-head">' +
        '<div><h2 id="mw-signin-title">Sign in</h2><p>Sign in once and your courses follow you to any device.</p></div>' +
        '<button class="mw-si-close" type="button" aria-label="Close sign in">×</button>' +
      '</div>' +
      '<div class="mw-si-way lime">' +
        '<h3>Use your Google account</h3>' +
        '<p>New here, or buying a course? This is the way in.</p>' +
        '<div id="mw-g-signin-btn"></div>' +
      '</div>' +
      '<div class="mw-si-way">' +
        '<h3>Already bought? Email me a link</h3>' +
        '<p>No password. We send a link to the address you paid with; open it and you’re in.</p>' +
        '<form novalidate><label for="mw-si-email">Your email address' +
          '<input id="mw-si-email" name="email" type="email" inputmode="email" autocomplete="email"></label>' +
          '<button class="mw-si-send" type="submit">Send the link</button></form>' +
        '<output id="mw-si-result" for="mw-si-email" aria-live="polite"></output>' +
        '<p class="mw-si-more"><a href="/privacy/">What we keep, and why</a></p>' +
      '</div>';
    document.body.appendChild(dialog);

    dialog.querySelector('.mw-si-close').addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
    var form = dialog.querySelector('form'), email = dialog.querySelector('#mw-si-email');
    var send = dialog.querySelector('.mw-si-send'), result = dialog.querySelector('#mw-si-result');
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var address = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { result.textContent = 'That doesn’t look like an email address. Check it and try again.'; return; }
      send.disabled = true; result.textContent = 'Sending…';
      apiPost('/request', { email: address }).then(function () {
        result.textContent = 'If that email has purchases, we’ve sent an access link. Check your inbox.';
      }, function () {
        result.textContent = 'Something went wrong. Please check your connection and try again.';
      }).then(function () { send.disabled = false; });
    });
    return dialog;
  }

  function openSignIn() {
    if (currentUser) return;
    var dialog = createSignInDialog();
    if (dialog.open) return;
    dialog.querySelector('#mw-si-result').textContent = '';
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    renderGoogleButton();
  }

  function closeSignIn() {
    var dialog = document.getElementById('mw-signin');
    if (dialog && dialog.open) dialog.close();
  }

  // ---------------------------------------------------------------------------
  // Page sign-in controls. A page never wires or hides its own sign-in button:
  // it marks it, and this module owns it on every sign-in change.
  //   data-mw-signin                 a control that opens the sign-in pop-up
  //   data-mw-when="signed-out"      shown only when signed out
  //   data-mw-when="signed-in"       shown only when signed in
  //   data-mw-user (in a signed-in block)  filled with the signed-in email, as text
  // A page that draws a control after load passes it to mwAuth.wireSignIn().
  // ---------------------------------------------------------------------------

  function eachMatch(root, selector, fn) {
    if (!root) return;
    if (root.matches && root.matches(selector)) fn(root);
    if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll(selector), fn);
  }

  function wireSignIn(root) {
    eachMatch(root || document, '[data-mw-signin]', function (el) {
      if (el.hasAttribute('data-mw-bound')) return;
      el.setAttribute('data-mw-bound', '');
      el.addEventListener('click', function (e) {
        if (e && e.preventDefault) e.preventDefault();
        openSignIn();
      });
    });
  }

  function updatePageControls() {
    var signedIn = !!currentUser;
    wireSignIn(document);
    eachMatch(document, '[data-mw-when="signed-out"]', function (el) { el.hidden = signedIn; });
    eachMatch(document, '[data-mw-when="signed-in"]', function (el) {
      el.hidden = !signedIn;
      eachMatch(el, '[data-mw-user]', function (u) { u.textContent = signedIn ? currentUser.email : ''; });
    });
  }

  function updateUI() {
    applyModuleLocks();
    updatePageControls();

    var bar = document.getElementById('mw-auth-bar');
    if (!bar) return;
    var inner = bar.querySelector('.mw-auth-inner');
    if (!inner) return;

    if (currentUser) {
      closeSignIn();
      inner.innerHTML =
        '<span class="mw-auth-name">' + escapeHtml(currentUser.name || currentUser.email) + '</span>' +
        '<a href="/account/" class="mw-auth-account-link">My account</a>' +
        '<button class="mw-auth-signout" id="mw-signout-btn" type="button">Sign out</button>';
      document.getElementById('mw-signout-btn').addEventListener('click', signOut);

      // Show buy buttons (user is signed in)
      showBuyButtons();
      updateBuySection();
    } else {
      inner.innerHTML = '<button class="mw-auth-signin" id="mw-signin-btn" type="button" aria-haspopup="dialog">Sign in</button>';
      var signInBtn = document.getElementById('mw-signin-btn');
      if (signInBtn) signInBtn.addEventListener('click', openSignIn);

      // Gate buy buttons behind login
      gateBuyButtons();
      updateBuySection();
    }
  }

  // Google's button is drawn only inside the pop-up, and only by Google's own script.
  function renderGoogleButton() {
    var btnContainer = document.getElementById('mw-g-signin-btn');
    if (!btnContainer) return;
    if (!window.google || !window.google.accounts) {
      // Google's script has not loaded (slow connection, or a content blocker).
      btnContainer.textContent = 'Google sign-in has not loaded. Check your connection or content blocker, then reload the page.';
      return;
    }
    btnContainer.textContent = '';

    google.accounts.id.renderButton(btnContainer, {
      type: 'standard',
      shape: 'rectangular',
      theme: 'outline',
      size: 'large',
      text: 'continue_with',
      width: 280,
    });
  }

  // ---------------------------------------------------------------------------
  // Purchase gating — hide buy buttons if not signed in
  // ---------------------------------------------------------------------------

  function gateSection(sectionId, gateBtnId) {
    var section = document.getElementById(sectionId);
    if (!section) return;

    // Store original content so we can restore it on sign-in
    if (!section.dataset.originalHtml) {
      section.dataset.originalHtml = section.innerHTML;
    }

    section.innerHTML =
      '<div class="mw-buy-signin-gate">' +
        '<p>Sign in to buy. It takes one click, and your purchase follows you to any device.</p>' +
        '<button type="button" class="mw-gate-btn" id="' + gateBtnId + '">Sign in to buy</button>' +
      '</div>';
    var gateBtn = document.getElementById(gateBtnId);
    if (gateBtn) gateBtn.addEventListener('click', openSignIn);
  }

  function gateBuyButtons() {
    gateSection('mw-buy-section', 'mw-gate-g-btn');
    gateSection('mw-premium-section', 'mw-gate-g-btn-premium');
  }

  function showBuyButtons() {
    var sections = ['mw-buy-section', 'mw-premium-section'];
    sections.forEach(function (id) {
      var section = document.getElementById(id);
      if (!section || !section.dataset.originalHtml) return;
      section.innerHTML = section.dataset.originalHtml;
    });

    // Inject promo codes into Premium payment links
    injectUpgradeCredit();
  }

  // Course-page buy section. Hidden only when the user has full access (top
  // tier or Premium). With a lower tier it stays visible, with that tier's
  // box marked "Owned" and any tier below it "Included", in place of their
  // buy buttons. Boxes are the [data-tier] elements inside the section.
  function updateBuySection() {
    var buySection = document.getElementById('mw-buy-section');
    var slug = getPageSlug();
    if (!buySection || !slug) return;

    if (hasAccess(slug)) {
      buySection.style.display = 'none';
      return;
    }
    buySection.style.display = '';

    var ladder = unlocksFor(slug);
    var owned = ownedTier(slug);
    var boxes = buySection.querySelectorAll('[data-tier]');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var tier = box.getAttribute('data-tier');
      var covered = !!owned && Object.prototype.hasOwnProperty.call(ladder, tier) && ladder[tier] <= ladder[owned];
      var link = box.querySelector('a[data-link]');
      var label = box.querySelector('.mw-owned-label');
      if (link) {
        if (!link.hasAttribute('data-mw-display')) link.setAttribute('data-mw-display', link.style.display || '');
        link.style.display = covered ? 'none' : link.getAttribute('data-mw-display');
      }
      if (covered && !label) {
        label = document.createElement('div');
        label.className = 'mw-owned-label';
        box.appendChild(label);
      }
      if (label) {
        label.textContent = tier === owned ? 'Owned' : 'Included';
        label.style.display = covered ? 'inline-block' : 'none';
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Inject upgrade credit promo codes into Premium payment links
  // ---------------------------------------------------------------------------

  // A Premium link is an <a data-link="lifetime"> or <a data-link="annual">
  // (its href is written from /assets/pricing.js by scripts/build-pay-links.js).
  function injectUpgradeCredit() {
    var token = getSession();
    if (!token) return;

    // Only fetch if there are Premium links on this page
    var premiumLinks = Array.prototype.slice.call(document.querySelectorAll('a[data-link="lifetime"], a[data-link="annual"]'));
    if (premiumLinks.length === 0) return;

    apiGet('/auth/upgrade-credit', token)
      .then(function (data) {
        if (!data.ok || !data.promoCode) return;
        premiumLinks.forEach(function (a) {
          // Strip any existing promo code param
          var url = a.href.split('?')[0];
          a.href = url + '?prefilled_promo_code=' + encodeURIComponent(data.promoCode);

          // Update button text to show effective price if visible.
          // Base prices come from /assets/pricing.js (window.MW_PRICES) when the page loads it;
          // pages without it fall back to the base price the API returned.
          var MP = window.MW_PRICES;
          var which = a.getAttribute('data-link');
          if (which === 'lifetime' && data.lifetimeEffective < data.lifetimePrice) {
            var text = a.textContent || a.innerText;
            var lifeBase = '£' + (MP ? MP.lifetime : data.lifetimePrice).toFixed(2);
            if (text.indexOf(lifeBase) !== -1) {
              a.textContent = text.replace(lifeBase, '£' + data.lifetimeEffective.toFixed(2));
            }
          }
          if (which === 'annual' && data.annualEffective < data.annualPrice) {
            var text2 = a.textContent || a.innerText;
            var annBase = '£' + (MP ? MP.annual : data.annualPrice).toFixed(2);
            if (text2.indexOf(annBase) !== -1) {
              a.textContent = text2.replace(annBase, '£' + data.annualEffective.toFixed(2));
            }
          }
        });
      })
      .catch(function () { /* silently fail — links work without promo */ });
  }

  function getPageSlug() {
    var match = window.location.pathname.match(/\/academy\/([^/]+)/);
    return match ? match[1] : null;
  }

  function escapeHtml(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------------------------------------------------------------------------
  // Load Google Identity Services
  // ---------------------------------------------------------------------------

  function loadGoogleGIS() {
    if (!GOOGLE_CLIENT_ID) return;
    if (document.getElementById('mw-gis-script')) return;

    var script = document.createElement('script');
    script.id = 'mw-gis-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = function () {
      gisLoaded = true;
      google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      // Re-render UI now that GIS is ready
      updateUI();
      // If the pop-up was opened before Google's script arrived, draw its button now.
      var dialog = document.getElementById('mw-signin');
      if (dialog && dialog.open) renderGoogleButton();
    };
    document.head.appendChild(script);
  }

  // ---------------------------------------------------------------------------
  // Return from Stripe checkout (?session_id=...)
  // The URL is never trusted. Access flags are set only from the Worker's
  // verified purchase data (refreshPurchases / sign-in), never from the URL.
  // ---------------------------------------------------------------------------

  var CHECKOUT_NOTICE = 'Payment received. Sign in with the Google account for the email you paid with to unlock your course.';
  var CHECKOUT_RETRY_NOTICE = "Couldn't confirm your purchase just now. Reload in a minute.";

  function showPaymentReceivedNotice(text) {
    var note = document.createElement('div');
    note.id = 'mw-payment-notice';
    note.setAttribute('role', 'status');
    note.textContent = text || CHECKOUT_NOTICE;
    note.className = 'mw-payment-notice';   // styled in /assets/four-signs.css
    // Sit just before the buy section, so mw-auth's sign-in gate (which rewrites
    // the section's contents) leaves the notice in place.
    var ids = ['mw-buy-section', 'mw-premium-section'];
    for (var i = 0; i < ids.length; i++) {
      var section = document.getElementById(ids[i]);
      if (section && section.parentNode) {
        section.parentNode.insertBefore(note, section);
        return;
      }
    }
    document.body.insertBefore(note, document.body.firstChild);
  }

  function handleCheckoutReturn() {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    if (!params.has('session_id')) return;

    params.delete('session_id');
    var qs = params.toString();
    try {
      window.history.replaceState({}, '', window.location.pathname + (qs ? '?' + qs : '') + window.location.hash);
    } catch (e) { /* ignore */ }

    if (getSession()) {
      refreshPurchases()
        .then(function () { window.location.reload(); })
        .catch(function (err) {
          // A 401 has already signed the user out, so ask them to sign in;
          // anything else is transient, so they stay signed in and retry.
          showPaymentReceivedNotice(isAuthFailure(err) ? CHECKOUT_NOTICE : CHECKOUT_RETRY_NOTICE);
        });
    } else {
      showPaymentReceivedNotice();
    }
  }

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------

  function start() {
    createAuthBar();
    loadGoogleGIS();
    restoreSession();
    // Draw the signed-out bar and gate the buy buttons now, without waiting for
    // Google's script: it may be slow or blocked, and the emailed link needs no Google.
    if (!currentUser) updateUI();
    applyModuleLocks();
    handleCheckoutReturn();
  }

  function init() {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        start();
      });
    } else {
      start();
    }
  }

  // ---------------------------------------------------------------------------
  // Public API
  // ---------------------------------------------------------------------------

  window.mwAuth = {
    getUser: function () { return currentUser; },
    isSignedIn: function () { return !!currentUser; },
    canOpen: canOpen,
    getTier: getTier,
    hasAccess: hasAccess,
    signOut: signOut,
    openSignIn: openSignIn,
    wireSignIn: wireSignIn,
    noteModule: noteModule,
    lastModule: lastModule,
    setSessionFromResponse: setSessionFromResponse,
    refreshPurchases: refreshPurchases,
    onAuthChange: function (fn) {
      listeners.push(fn);
      fn(currentUser);
    },
    // The Worker's address in use (after any data-api override): the one
    // place a page finds it. account/ and restore/ read it from here.
    apiBase: API_BASE,
  };

  init();
})();
