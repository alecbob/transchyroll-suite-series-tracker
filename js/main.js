(function () {
  'use strict';

  var SUPPORTED_LANGS = ['en', 'it', 'pt', 'es', 'de'];
  var AUTO_LANGS = ['it', 'pt', 'es', 'de'];
  var LANG_STORAGE_KEY = 'tc-eco-lang';
  var THEME_STORAGE_KEY = 'tc-eco-theme';
  var translations = window.TC_TRANSLATIONS || {};

  var root = document.documentElement;
  var langSelect = document.getElementById('lang-select');
  var themeToggle = document.getElementById('theme-toggle');
  var themeLabel = document.getElementById('theme-label');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var metaDesc = document.querySelector('meta[name="description"]');

  var currentLang = 'en';

  function t(key) {
    var dict = translations[currentLang] || translations.en || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      return dict[key];
    }
    var fallback = translations.en || {};
    return Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : '';
  }

  /* ========================================================================
     1. Multilingual System (EN base + IT, PT, ES, DE) with auto-detection
     ======================================================================== */
  function detectInitialLanguage() {
    try {
      var saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (SUPPORTED_LANGS.indexOf(saved) !== -1) {
        return saved;
      }
    } catch (e) {}

    var navLang = ((navigator.languages && navigator.languages[0]) || navigator.language || 'en').toLowerCase();
    for (var i = 0; i < AUTO_LANGS.length; i++) {
      if (navLang.indexOf(AUTO_LANGS[i]) === 0) {
        return AUTO_LANGS[i];
      }
    }
    return 'en';
  }

  function updateThemeLabel() {
    var theme = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? t('theme_to_light') : t('theme_to_dark');
    }
  }

  function applyLanguage(lang, persist) {
    if (SUPPORTED_LANGS.indexOf(lang) === -1) {
      lang = 'en';
    }
    currentLang = lang;
    root.setAttribute('lang', lang);

    if (langSelect) {
      langSelect.value = lang;
    }

    if (persist) {
      try {
        localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch (e) {}
    }

    var pageTitle = t('meta_title');
    if (pageTitle) document.title = pageTitle;
    var pageDesc = t('meta_desc');
    if (metaDesc && pageDesc) metaDesc.setAttribute('content', pageDesc);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n'));
      if (val) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-html'));
      if (val) el.innerHTML = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-placeholder'));
      if (val) el.setAttribute('placeholder', val);
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var val = t(el.getAttribute('data-i18n-aria'));
      if (val) el.setAttribute('aria-label', val);
    });

    updateThemeLabel();
    updateVideoControlLabels();
  }

  /* ========================================================================
     2. Dark / Light Mode Toggle with localStorage persistence
     ======================================================================== */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    updateThemeLabel();
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0B0D10' : '#F6F7FA');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {}
  }

  var initialLang = detectInitialLanguage();
  if (initialLang === 'en') {
    currentLang = 'en';
    root.setAttribute('lang', 'en');
    if (langSelect) {
      langSelect.value = 'en';
    }
  } else {
    applyLanguage(initialLang, false);
  }
  applyTheme(root.getAttribute('data-theme') || 'dark');

  if (langSelect) {
    langSelect.addEventListener('change', function () {
      applyLanguage(langSelect.value, true);
    });
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ========================================================================
     3. Responsive Mobile Menu
     ======================================================================== */
  var mobileBtn = document.getElementById('mobile-menu-btn');
  var navMenu = document.getElementById('nav-menu');

  if (mobileBtn && navMenu) {
    mobileBtn.addEventListener('click', function () {
      var isOpen = navMenu.classList.toggle('open');
      mobileBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('open');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ========================================================================
     4. Vertical 9:16 Video Reels: Custom Play/Pause, Mute/Unmute & Visibility
     ======================================================================== */
  var reelVideos = Array.prototype.slice.call(document.querySelectorAll('.reel-video'));

  function syncVideoControlUI(video) {
    var frame = video.closest('.video-frame-9x16');
    if (!frame) return;

    var isPaused = video.paused;
    var isUnmuted = !video.muted;
    frame.classList.toggle('is-paused', isPaused);
    frame.classList.toggle('is-unmuted', isUnmuted);

    var playBtn = frame.querySelector('.btn-play-pause');
    if (playBtn) {
      var playLabel = isPaused ? t('demo_play_aria') : t('demo_pause_aria');
      var playTitle = isPaused ? t('demo_play_title') : t('demo_pause_title');
      playBtn.setAttribute('aria-label', playLabel);
      playBtn.setAttribute('title', playTitle);
    }

    var muteBtn = frame.querySelector('.btn-mute-toggle');
    if (muteBtn) {
      var muteLabel = isUnmuted ? t('demo_mute_aria') : t('demo_unmute_aria');
      var muteTitle = isUnmuted ? t('demo_mute_title') : t('demo_unmute_title');
      muteBtn.setAttribute('aria-label', muteLabel);
      muteBtn.setAttribute('title', muteTitle);
    }
  }

  function updateVideoControlLabels() {
    if (!reelVideos || !reelVideos.length) return;
    reelVideos.forEach(syncVideoControlUI);
  }

  function toggleReelPlay(video) {
    if (video.paused) {
      video.dataset.userPaused = 'false';
      video.play().catch(function () {});
    } else {
      video.dataset.userPaused = 'true';
      video.pause();
    }
    syncVideoControlUI(video);
  }

  reelVideos.forEach(function (video) {
    var frame = video.closest('.video-frame-9x16');
    if (!frame) return;

    var playBtn = frame.querySelector('.btn-play-pause');
    var muteBtn = frame.querySelector('.btn-mute-toggle');

    video.addEventListener('play', function () {
      syncVideoControlUI(video);
    });
    video.addEventListener('pause', function () {
      syncVideoControlUI(video);
    });
    video.addEventListener('volumechange', function () {
      syncVideoControlUI(video);
    });

    video.addEventListener('click', function () {
      toggleReelPlay(video);
    });

    if (playBtn) {
      playBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        toggleReelPlay(video);
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willUnmute = video.muted;
        if (willUnmute) {
          reelVideos.forEach(function (other) {
            if (other !== video && !other.muted) {
              other.muted = true;
              syncVideoControlUI(other);
            }
          });
        }
        video.muted = !willUnmute;
        syncVideoControlUI(video);
      });
    }

    syncVideoControlUI(video);
  });

  if (reelVideos.length && 'IntersectionObserver' in window) {
    var videoObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var video = entry.target;
          if (entry.isIntersecting) {
            if (video.dataset.userPaused !== 'true') {
              video.play().catch(function () {});
            }
          } else {
            video.pause();
          }
          syncVideoControlUI(video);
        });
      },
      { threshold: 0.35 }
    );

    reelVideos.forEach(function (video) {
      videoObserver.observe(video);
    });
  }

  /* ========================================================================
     5. FAQ Accordion
     ======================================================================== */
  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ========================================================================
     8. Web3Forms Contact Form submission without page reload
     ======================================================================== */
  var contactForm = document.getElementById('contact-form');
  var formFeedback = document.getElementById('form-feedback');
  var submitBtn = document.getElementById('contact-submit-btn');

  function showFormFeedback(message, isError) {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.classList.toggle('error', Boolean(isError));
    formFeedback.hidden = false;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var formData = new FormData(contactForm);
      var accessKey = formData.get('access_key');

      if (submitBtn) submitBtn.disabled = true;
      if (formFeedback) formFeedback.hidden = true;

      if (!accessKey || accessKey === 'INSERISCI_LA_TUA_CHIAVE_WEB3FORMS') {
        showFormFeedback(t('form_demo_ok'), false);
        contactForm.reset();
        if (submitBtn) submitBtn.disabled = false;
        return;
      }

      fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          return res.json().then(function (data) {
            return { ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.success) {
            showFormFeedback(t('form_send_ok'), false);
            contactForm.reset();
          } else {
            showFormFeedback(t('form_send_err'), true);
          }
        })
        .catch(function () {
          showFormFeedback(t('form_net_err'), true);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }

  /* ========================================================================
     9. Toast notification for placeholder Checkout / Download buttons
     ======================================================================== */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.hidden = true;
    }, 3500);
  }

  document.querySelectorAll('[data-action-toast-key]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var href = link.getAttribute('href') || '';
      if (href.indexOf('#') === 0) {
        e.preventDefault();
        var msg = t(link.getAttribute('data-action-toast-key'));
        showToast(t('toast_prefix') + msg);
      }
    });
  });
})();
