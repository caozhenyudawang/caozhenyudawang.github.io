(function () {
  'use strict';

  const DATA = window.SITE_DATA;
  if (!DATA || !DATA.site || !DATA.profile) return;

  const site = DATA.site;
  const profile = DATA.profile;
  const posts = Array.isArray(DATA.posts) ? DATA.posts : [];
  const channels = Array.isArray(DATA.channels) ? DATA.channels : [];
  const gallery = Array.isArray(DATA.gallery) ? DATA.gallery : [];
  const topics = Array.isArray(DATA.topics) ? DATA.topics : [];
  const heroSlides = DATA.hero && Array.isArray(DATA.hero.slides) ? DATA.hero.slides : [];
  const yearData = DATA.year || { year: new Date().getFullYear(), posts: 0, images: 0, months: 0, monthly: [] };
  const PAGE = document.body.dataset.page || 'home';
  const themeKey = 'caozhenyu-theme';

  const icons = {
    home: '<path d="M3 10.8 12 3l9 7.8"/><path d="M5.3 9.4V21h13.4V9.4"/><path d="M9.5 21v-6.3h5V21"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v18H6.5A2.5 2.5 0 0 1 4 18.5z"/><path d="M12 3h5.5A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5H12"/>',
    images: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-4.5-4.5L7 20"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    arrowLeft: '<path d="m15 18-6-6 6-6"/>',
    arrowRight: '<path d="m9 6 6 6-6 6"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    play: '<path d="m8 5 11 7-11 7z"/>',
  };

  const ui = { menuOpen: false, lightboxOpen: false };
  const lightbox = { items: [], index: 0, trigger: null };

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || '') + '</svg>';
  }

  function params() {
    try { return new URLSearchParams(window.location.search); } catch (error) { return new URLSearchParams(); }
  }

  function currentQuery() {
    return String(params().get('q') || '').trim();
  }

  function channelByName(value) {
    return channels.find(function (channel) { return channel.name === value || channel.id === value; }) || null;
  }

  function articlesHref(channel, query) {
    const search = new URLSearchParams();
    if (channel) search.set('channel', channel);
    if (query) search.set('q', query);
    const suffix = search.toString();
    return 'articles.html' + (suffix ? '?' + suffix : '');
  }

  function syncSearchValues(query) {
    $$('#site-topbar input[name="q"], #mobileMenu input[name="q"]').forEach(function (input) {
      input.value = query;
    });
  }

  function syncBodyLock() {
    document.body.classList.toggle('no-scroll', ui.menuOpen || ui.lightboxOpen);
  }

  const navItems = [
    { page: 'home', href: 'index.html', label: '首页', icon: 'home' },
    { page: 'articles', href: 'articles.html', label: '文章', icon: 'book' },
    { page: 'gallery', href: 'gallery.html', label: '相册', icon: 'images' },
    { page: 'about', href: 'about.html', label: '关于', icon: 'user' },
  ];

  function isActiveNav(item) {
    if (item.page === 'home') return PAGE === 'home';
    if (item.page === 'articles') return PAGE === 'articles' || PAGE === 'article';
    return PAGE === item.page;
  }

  function renderTopbar() {
    const mount = $('#site-topbar');
    if (!mount) return;
    const query = currentQuery();
    const links = navItems.map(function (item) {
      const active = isActiveNav(item);
      return '<a href="' + item.href + '"' + (active ? ' class="is-active" aria-current="page"' : '') + '>' + item.label + '</a>';
    }).join('');

    mount.innerHTML = `
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" href="index.html" aria-label="${esc(site.brand)}">
            <span class="brand-main">${esc(site.brandMain)}</span><span class="brand-tail">${esc(site.brandTail)}</span>
          </a>
          <div class="topbar-actions">
            <form class="top-search" action="articles.html" method="get" role="search">
              <input type="search" name="q" value="${esc(query)}" placeholder="搜索文章..." autocomplete="off" aria-label="搜索文章">
              <button type="submit" aria-label="搜索">${icon('search')}</button>
            </form>
            <button class="icon-btn theme-toggle" id="themeToggle" type="button" aria-label="切换到深色模式">${icon('moon')}</button>
            <a class="top-avatar" href="about.html" aria-label="关于${esc(profile.name)}">
              <img src="${esc(profile.avatar)}" alt="${esc(profile.name)}的头像">
            </a>
            <button class="icon-btn menu-toggle" id="menuToggle" type="button" aria-label="打开菜单" aria-expanded="false" aria-controls="mobileMenu">${icon('menu')}</button>
          </div>
        </div>
      </header>
      <div class="mobile-menu" id="mobileMenu" hidden>
        <form class="mobile-search" action="articles.html" method="get" role="search">
          <input type="search" name="q" value="${esc(query)}" placeholder="搜索文章..." autocomplete="off" aria-label="搜索文章">
          <button type="submit">搜索</button>
        </form>
        <nav class="mobile-links" aria-label="移动端导航">${links}</nav>
      </div>
    `;
  }

  function renderRail() {
    const mount = $('#site-rail');
    if (!mount) return;
    mount.innerHTML = `
      <nav class="rail" aria-label="站点导航">
        ${navItems.map(function (item) {
          const active = isActiveNav(item);
          return `<a class="rail-link${active ? ' is-active' : ''}" href="${item.href}" data-label="${item.label}" title="${item.label}" aria-label="${item.label}"${active ? ' aria-current="page"' : ''}>${icon(item.icon)}</a>`;
        }).join('')}
      </nav>
    `;
  }

  function renderFooter() {
    const mount = $('#site-footer');
    if (!mount) return;
    const year = new Date().getFullYear();
    mount.innerHTML = `
      <footer class="footer">
        <div class="footer-inner container">
          <a class="footer-brand" href="index.html"><span>${esc(site.brandMain)}</span> ${esc(site.brandTail)}</a>
          <p class="footer-tagline">${esc(site.tagline)}</p>
          <p class="footer-copy">© ${year} ${esc(profile.name)}</p>
        </div>
      </footer>
    `;
  }

  function updateThemeButton() {
    const button = $('#themeToggle');
    if (!button) return;
    const dark = document.documentElement.dataset.theme === 'dark';
    const label = dark ? '切换到浅色模式' : '切换到深色模式';
    button.innerHTML = icon(dark ? 'sun' : 'moon');
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#0b1320' : '#f3f7fd');
    try { localStorage.setItem(themeKey, theme); } catch (error) {}
    updateThemeButton();
  }

  function setupTheme() {
    updateThemeButton();
    const button = $('#themeToggle');
    if (!button) return;
    button.addEventListener('click', function () {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  function closeMenu() {
    const menu = $('#mobileMenu');
    const button = $('#menuToggle');
    if (!menu || !button) return;
    menu.hidden = true;
    ui.menuOpen = false;
    button.innerHTML = icon('menu');
    button.setAttribute('aria-label', '打开菜单');
    button.setAttribute('aria-expanded', 'false');
    syncBodyLock();
  }

  function setupMenu() {
    const menu = $('#mobileMenu');
    const button = $('#menuToggle');
    if (!menu || !button) return;

    button.addEventListener('click', function (event) {
      event.stopPropagation();
      if (ui.menuOpen) {
        closeMenu();
        return;
      }
      menu.hidden = false;
      ui.menuOpen = true;
      button.innerHTML = icon('close');
      button.setAttribute('aria-label', '关闭菜单');
      button.setAttribute('aria-expanded', 'true');
      syncBodyLock();
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('click', function (event) {
      if (!ui.menuOpen) return;
      if (menu.contains(event.target) || button.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && ui.menuOpen) closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1360) closeMenu();
    });
  }

  function renderLightboxShell() {
    const mount = $('#site-overlays');
    if (!mount) return;
    if ($('#lightbox')) return;
    mount.innerHTML = `
      <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="图片查看" hidden>
        <span class="lb-count" id="lbCount"></span>
        <button class="lb-close" type="button" aria-label="关闭图片查看">${icon('close')}</button>
        <button class="lb-nav lb-prev" type="button" aria-label="上一张">${icon('arrowLeft')}</button>
        <div class="lb-media">
          <img class="lb-image" id="lbImage" alt="">
          <p class="lb-caption" id="lbCaption"></p>
        </div>
        <button class="lb-nav lb-next" type="button" aria-label="下一张">${icon('arrowRight')}</button>
      </div>
    `;
  }

  function setLightboxItems(items) {
    lightbox.items = Array.isArray(items) ? items : [];
    lightbox.index = 0;
    lightbox.trigger = null;
  }

  function showLightbox(index) {
    if (!lightbox.items.length) return;
    const total = lightbox.items.length;
    lightbox.index = ((index % total) + total) % total;
    const item = lightbox.items[lightbox.index];
    const image = $('#lbImage');
    const caption = $('#lbCaption');
    const count = $('#lbCount');
    if (image) {
      image.src = item.full || item.src || '';
      image.alt = item.alt || '';
    }
    if (caption) caption.textContent = item.caption || item.alt || '';
    if (count) count.textContent = String(lightbox.index + 1) + ' / ' + String(total);
    $$('.lb-prev, .lb-next').forEach(function (button) { button.hidden = total < 2; });
  }

  function openLightbox(index, trigger) {
    const shell = $('#lightbox');
    if (!shell) return;
    ui.menuOpen = false;
    closeMenu();
    lightbox.trigger = trigger || null;
    ui.lightboxOpen = true;
    shell.hidden = false;
    syncBodyLock();
    showLightbox(index);
    const close = $('.lb-close', shell);
    if (close) close.focus();
  }

  function closeLightbox() {
    const shell = $('#lightbox');
    if (!shell) return;
    shell.hidden = true;
    ui.lightboxOpen = false;
    syncBodyLock();
    if (lightbox.trigger && typeof lightbox.trigger.focus === 'function') lightbox.trigger.focus();
    lightbox.trigger = null;
  }

  function setupLightbox() {
    const shell = $('#lightbox');
    if (!shell) return;

    shell.addEventListener('click', function (event) {
      if (event.target === shell) closeLightbox();
    });
    const close = $('.lb-close', shell);
    if (close) close.addEventListener('click', closeLightbox);
    const prev = $('.lb-prev', shell);
    const next = $('.lb-next', shell);
    if (prev) prev.addEventListener('click', function () { showLightbox(lightbox.index - 1); });
    if (next) next.addEventListener('click', function () { showLightbox(lightbox.index + 1); });

    document.addEventListener('click', function (event) {
      const trigger = event.target.closest('[data-lightbox-index]');
      if (!trigger) return;
      const index = Number(trigger.dataset.lightboxIndex);
      if (!Number.isFinite(index)) return;
      openLightbox(index, trigger);
    });

    document.addEventListener('keydown', function (event) {
      if (!ui.lightboxOpen) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        showLightbox(lightbox.index - 1);
      } else if (event.key === 'ArrowRight') {
        showLightbox(lightbox.index + 1);
      } else if (event.key === 'Tab') {
        const focusable = $$('.lb-close, .lb-prev, .lb-next', shell).filter(function (button) { return !button.hidden; });
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function emptyState(title, text, href, label) {
    return `
      <div class="empty-state">
        <h2 class="empty-title">${esc(title)}</h2>
        <p class="empty-text">${esc(text)}</p>
        ${href ? `<a class="btn btn-primary" href="${href}">${esc(label || '回到文章')}</a>` : ''}
      </div>
    `;
  }

  function renderHero() {
    const mount = $('#homeHero');
    if (!mount) return;

    const slidesMarkup = heroSlides.map(function (slide, index) {
      return `<div class="hero-slide${index === 0 ? ' is-active' : ''}" role="img" aria-label="${esc(slide.alt || '')}" style="background-image:url('${esc(slide.src)}')"></div>`;
    }).join('');

    const tagline = esc(site.tagline || '');
    const title = tagline.replace(/(热爱|生活|游戏|锻炼)/, '<em>$1</em>');
    const multiple = heroSlides.length > 1;
    const controls = multiple ? `
      <button class="hero-toggle" id="heroToggle" type="button" aria-label="暂停幻灯片">${icon('pause')}</button>
      <div class="hero-dots" aria-label="切换首页照片">
        ${heroSlides.map(function (slide, index) {
          return `<button class="hero-dot${index === 0 ? ' is-active' : ''}" type="button" data-slide="${index}" aria-label="第 ${index + 1} 张照片"></button>`;
        }).join('')}
      </div>
    ` : '';

    mount.innerHTML = `
      <section class="hero" aria-label="首页大图">
        <div class="hero-slides">${slidesMarkup}</div>
        <div class="hero-shade"></div>
        <div class="hero-inner container">
          <div class="hero-copy">
            <p class="hero-kicker">${esc(String(site.brand || "CAO'S BLOG").toUpperCase())}</p>
            <h1 class="hero-title">${title}</h1>
            <p class="hero-sub">${esc(profile.name)} · ${esc(profile.headline)}</p>
          </div>
          <div class="hero-bottom">
            <div class="hero-controls">${controls}</div>
            <div class="hero-meta">${esc(site.location)} / ${esc(site.locationLatin)}</div>
            <a class="hero-down" href="#homeContent">向下阅读 <span>↓</span></a>
          </div>
        </div>
      </section>
    `;

    if (!multiple) return;

    const slideElements = $$('.hero-slide', mount);
    const dots = $$('.hero-dot', mount);
    const toggle = $('#heroToggle', mount);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = { index: 0, paused: reduceMotion, timer: null };

    function updateToggle() {
      if (!toggle) return;
      toggle.innerHTML = icon(state.paused ? 'play' : 'pause');
      toggle.setAttribute('aria-label', state.paused ? '播放幻灯片' : '暂停幻灯片');
    }

    function paint() {
      slideElements.forEach(function (slide, index) {
        slide.classList.toggle('is-active', index === state.index);
        slide.setAttribute('aria-hidden', index === state.index ? 'false' : 'true');
      });
      dots.forEach(function (dot, index) {
        dot.classList.toggle('is-active', index === state.index);
        dot.setAttribute('aria-current', index === state.index ? 'true' : 'false');
      });
    }

    function stop() {
      if (state.timer) {
        window.clearInterval(state.timer);
        state.timer = null;
      }
    }

    function start() {
      stop();
      if (state.paused || document.hidden) return;
      state.timer = window.setInterval(function () {
        state.index = (state.index + 1) % heroSlides.length;
        paint();
      }, 7500);
    }

    function goTo(index) {
      state.index = ((index % heroSlides.length) + heroSlides.length) % heroSlides.length;
      paint();
      start();
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () { goTo(Number(dot.dataset.slide) || 0); });
    });

    if (toggle) {
      toggle.addEventListener('click', function () {
        state.paused = !state.paused;
        updateToggle();
        if (state.paused) stop(); else start();
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });

    updateToggle();
    paint();
    start();
  }

  function renderHome() {
    renderHero();

    const left = $('#homeLeft');
    const main = $('#homeMain');
    const right = $('#homeRight');
    if (!left || !main || !right) return;

    const tags = (profile.tags || []).map(function (tag) {
      return `<span class="tag-pill">#${esc(tag)}</span>`;
    }).join('');

    left.innerHTML = `
      <article class="card profile-card">
        <span class="eyebrow">ABOUT</span>
        <img class="profile-avatar" src="${esc(profile.avatar)}" alt="${esc(profile.name)}的头像">
        <h2 class="profile-name">${esc(profile.name)}</h2>
        <p class="profile-headline">${esc(profile.headline)}${profile.location ? ' · ' + esc(profile.location) : ''}</p>
        <p class="profile-bio">${esc(profile.bio)}</p>
        <a class="text-link" href="about.html">查看个人介绍 →</a>
      </article>
      <article class="card channels-card">
        <span class="eyebrow">CHANNELS</span>
        <h2>频道</h2>
        <div class="channel-list">
          ${channels.map(function (channel, index) {
            return `
              <a class="channel-item" href="${articlesHref(channel.name, '')}">
                <span class="channel-index">${String(index + 1).padStart(2, '0')}</span>
                <span class="channel-copy">
                  <span class="channel-name">${esc(channel.name)}</span>
                  <span class="channel-caption">${esc(channel.caption)}</span>
                </span>
                <span class="channel-count">${channel.count ? channel.count + ' 篇' : '待更新'}</span>
              </a>
            `;
          }).join('')}
        </div>
      </article>
    `;

    const feed = posts.slice(0, 4).map(function (post) {
      return `
        <a class="feed-item" href="article.html?id=${encodeURIComponent(post.id)}">
          <span class="feed-thumb">
            ${post.cover ? `<img src="${esc(post.cover)}" alt="" loading="lazy">` : ''}
          </span>
          <span class="feed-body">
            <span class="feed-title">${esc(post.title)}</span>
            <span class="feed-meta">
              <span class="chip">${esc(post.module)}</span>
              <span>${esc(post.dateLabel)}</span>
              <span class="dot-sep">·</span>
              <span>${post.images.length} 张照片</span>
            </span>
          </span>
        </a>
      `;
    }).join('');

    main.innerHTML = `
      <article class="card feed-card">
        <div class="card-head">
          <div>
            <span class="eyebrow">RECENT POSTS</span>
            <h2>最近更新</h2>
          </div>
          <a class="text-link" href="articles.html">全部文章 →</a>
        </div>
        <div class="feed-list">${feed || '<p class="empty-text">还没有记录。</p>'}</div>
      </article>
    `;

    const albumPicks = gallery.length >= 4
      ? [0, Math.floor(gallery.length / 4), Math.floor(gallery.length / 2), Math.floor(gallery.length * 0.75)]
          .map(function (index) { return gallery[index % gallery.length]; })
      : gallery.slice(0, 4);
    const albumImages = albumPicks.map(function (item) {
      return `<a href="gallery.html" aria-label="${esc(item.title)}"><img src="${esc(item.thumb)}" alt="${esc(item.alt)}" loading="lazy"></a>`;
    }).join('');

    const postYears = [...new Set(posts.map(function (post) { return post.year; }).filter(Boolean))].sort(function (a, b) { return a - b; });
    const albumYearRange = postYears.length > 1
      ? postYears[0] + '–' + postYears[postYears.length - 1]
      : String(postYears[0] || '');

    const yearBannerImage = (heroSlides[1] || heroSlides[0] || {}).src || '';
    const maxMonth = Math.max.apply(null, (yearData.monthly || []).map(function (item) { return item.count; }).concat([1]));
    const bars = (yearData.monthly || []).map(function (item) {
      const height = item.count ? Math.max(14, Math.round((item.count / maxMonth) * 100)) : 4;
      return `<span class="year-bar" title="${item.month} 月：${item.count} 条"><span class="year-bar-fill${item.count ? ' is-active' : ''}" style="height:${height}%"></span></span>`;
    }).join('');

    right.innerHTML = `
      <article class="card album-card">
        <div class="card-head">
          <div>
            <span class="eyebrow">ALBUM</span>
            <h2>照片相册</h2>
          </div>
          <a class="text-link" href="gallery.html">进入相册 →</a>
        </div>
        <div class="album-mosaic">${albumImages || '<p class="empty-text">还没有照片。</p>'}</div>
        <div class="album-meta">
          <span>${gallery.length} 张照片 · ${posts.length} 篇记录</span>
          <span>${esc(albumYearRange)}</span>
        </div>
      </article>
      <article class="card year-card">
        <div class="year-banner" style="background-image:url('${esc(yearBannerImage)}')">
          <span class="year-ghost" aria-hidden="true">${yearData.year}</span>
          <span class="eyebrow">YEAR IN REVIEW</span>
          <h2>年度回顾</h2>
          <p>记录这一年的照片与足迹。</p>
        </div>
        <div class="year-body">
          <div class="year-stats">
            <div class="year-stat"><strong>${yearData.posts}</strong><span>篇记录</span></div>
            <div class="year-stat"><strong>${yearData.images}</strong><span>张照片</span></div>
            <div class="year-stat"><strong>${yearData.months}</strong><span>个活跃月份</span></div>
            <div class="year-stat"><strong>${topics.length}</strong><span>个主题</span></div>
          </div>
          <div class="year-chart" aria-label="${yearData.year} 年每月发布数量">${bars}</div>
          <div class="year-axis"><span>1月</span><span>6月</span><span>12月</span></div>
        </div>
      </article>
      <article class="card topics-card">
        <span class="eyebrow">TOPICS</span>
        <h2>主题索引</h2>
        <div class="topic-list">
          ${topics.map(function (topic) {
            return `<a class="topic-item" href="${articlesHref('', topic.name)}"><span class="topic-name"><span>#</span>${esc(topic.name)}</span><span class="topic-count">${topic.count} 篇</span></a>`;
          }).join('')}
        </div>
        ${tags ? `<div class="tag-cloud">${tags}</div>` : ''}
      </article>
      <article class="card note-card">
        <span class="eyebrow">NOTE</span>
        <p class="note-text">${esc(profile.bio)}</p>
        <span class="note-sign">${esc(profile.latin || profile.name)} · ${esc(site.locationLatin)}</span>
      </article>
    `;
  }

  function renderArticlesHead(query, activeChannel, filtered) {
    const mount = $('#articlesHead');
    if (!mount) return;

    const description = activeChannel
      ? activeChannel.caption
      : '生活、游戏与锻炼，慢慢写成自己的记录。';
    const title = activeChannel ? activeChannel.name : '文章';
    const chipQuery = query;
    const filters = [
      `<a class="filter-chip${activeChannel ? '' : ' is-active'}" href="${articlesHref('', chipQuery)}">全部 <span>${posts.length}</span></a>`,
      ...channels.map(function (channel) {
        return `<a class="filter-chip${activeChannel && activeChannel.id === channel.id ? ' is-active' : ''}" href="${articlesHref(channel.name, chipQuery)}">${esc(channel.name)} <span>${channel.count}</span></a>`;
      }),
    ].join('');

    mount.innerHTML = `
      <header class="page-head">
        <p class="page-kicker">ARTICLES</p>
        <h1 class="page-title">${esc(title)}</h1>
        <p class="page-desc">${esc(description)}</p>
      </header>
      <form class="search-form" action="articles.html" method="get" role="search">
        ${activeChannel ? `<input type="hidden" name="channel" value="${esc(activeChannel.name)}">` : ''}
        <label class="search-field">
          ${icon('search')}
          <input type="search" name="q" value="${esc(query)}" placeholder="搜索标题、标签、地点..." autocomplete="off" aria-label="搜索文章">
        </label>
        <button class="btn btn-primary" type="submit">搜索</button>
      </form>
      <div class="filter-row" aria-label="按频道筛选">${filters}</div>
      <p class="result-meta">${query ? `搜索 “${esc(query)}” · ` : ''}共 <strong>${filtered.length}</strong> 篇</p>
    `;
  }

  function renderArticles() {
    const query = currentQuery();
    const rawChannel = String(params().get('channel') || '').trim();
    const activeChannel = channelByName(rawChannel);
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = posts.filter(function (post) {
      if (activeChannel && post.channel !== activeChannel.id) return false;
      if (!terms.length) return true;
      const haystack = [post.title, post.module, post.location, ...(post.tags || [])].join(' ').toLowerCase();
      return terms.every(function (term) { return haystack.includes(term); });
    });

    document.title = (query ? '搜索：' + query : activeChannel ? activeChannel.name : '文章') + "｜Cao's Blog";
    syncSearchValues(query);
    renderArticlesHead(query, activeChannel, filtered);

    const app = $('#articlesApp');
    if (!app) return;

    if (!filtered.length) {
      app.innerHTML = emptyState(
        query || activeChannel ? '没有找到内容' : '还没有文章',
        query || activeChannel ? '换一个关键词，或者看看全部文章。' : '等待下一次更新。',
        'articles.html',
        '查看全部文章'
      );
      return;
    }

    app.innerHTML = `
      <div class="article-grid">
        ${filtered.map(function (post) {
          return `
            <a class="article-card" href="article.html?id=${encodeURIComponent(post.id)}">
              <span class="article-card-media">
                ${post.cover ? `<img src="${esc(post.cover)}" alt="" loading="lazy">` : ''}
              </span>
              <span class="article-card-body">
                <span class="article-card-meta">
                  <span class="chip">${esc(post.module)}</span>
                  <span>${esc(post.dateLabel)}</span>
                </span>
                <span class="article-card-title">${esc(post.title)}</span>
                <span class="article-card-foot">
                  <span>${post.images.length} 张照片${post.location ? ' · ' + esc(post.location) : ''}</span>
                  <span class="article-card-more">查看 →</span>
                </span>
              </span>
            </a>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderArticle() {
    const wrap = $('#articleWrap');
    if (!wrap) return;
    const id = String(params().get('id') || '');
    const post = posts.find(function (item) { return item.id === id; });
    if (!post) {
      wrap.innerHTML = emptyState('没有找到这篇记录', '链接可能已经改变，或者这篇内容还没有发布。', 'articles.html', '回到文章列表');
      return;
    }

    document.title = post.title + "｜Cao's Blog";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', post.title + ' · ' + (post.module || '') + ' · ' + (post.dateLabel || ''));

    const index = posts.findIndex(function (item) { return item.id === post.id; });
    const newer = posts[index - 1];
    const older = posts[index + 1];
    const tagChips = (post.tags || []).map(function (tag, tagIndex) {
      if (tagIndex === 0) return `<span class="chip">${esc(tag)}</span>`;
      return `<a class="chip" href="${articlesHref('', tag)}">#${esc(tag)}</a>`;
    }).join('');
    const metaLocation = post.location ? `<span class="dot-sep">·</span><span>${esc(post.location)}</span>` : '';

    wrap.innerHTML = `
      <a class="back-link" href="articles.html">${icon('arrowLeft')}全部文章</a>
      <header class="article-head">
        <div class="article-tags">${tagChips}</div>
        <h1 class="article-title">${esc(post.title)}</h1>
        <div class="article-meta-line">
          <span>${esc(post.dateLabel)}</span>
          ${metaLocation}
          <span class="dot-sep">·</span>
          <span>${post.images.length} 张照片</span>
        </div>
      </header>
      <section class="article-photos" aria-label="照片">
        <div class="article-photos-head">
          <span><strong>照片记录</strong> · 点击可放大</span>
          <span>共 ${post.images.length} 张</span>
        </div>
        <div class="photo-wall">
          ${post.images.map(function (image, imageIndex) {
            return `<button class="photo-button" type="button" data-lightbox-index="${imageIndex}" aria-label="查看照片：${esc(image.alt)}"><img src="${esc(image.thumb)}" alt="${esc(image.alt)}" loading="${imageIndex < 3 ? 'eager' : 'lazy'}"></button>`;
          }).join('')}
        </div>
      </section>
      <nav class="article-pager" aria-label="相邻文章">
        ${newer ? `<a class="pager-card" href="article.html?id=${encodeURIComponent(newer.id)}"><span class="pager-label">← 上一篇</span><span class="pager-title">${esc(newer.title)}</span></a>` : ''}
        ${older ? `<a class="pager-card next" href="article.html?id=${encodeURIComponent(older.id)}"><span class="pager-label">下一篇 →</span><span class="pager-title">${esc(older.title)}</span></a>` : ''}
      </nav>
    `;

    setLightboxItems(post.images.map(function (image) {
      return { full: image.full, thumb: image.thumb, alt: image.alt };
    }));
  }

  function renderGallery() {
    const wrap = $('#galleryWrap');
    if (!wrap) return;
    const postsWithImages = posts.filter(function (post) { return post.images.length; });
    if (!gallery.length) {
      wrap.innerHTML = `
        <header class="page-head">
          <p class="page-kicker">GALLERY</p>
          <h1 class="page-title">相册</h1>
          <p class="page-desc">还没有照片。</p>
        </header>
        ${emptyState('相册还是空的', '发布带图片的记录后，照片会出现在这里。', 'articles.html', '去看看文章')}
      `;
      return;
    }

    wrap.innerHTML = `
      <header class="page-head">
        <p class="page-kicker">GALLERY</p>
        <h1 class="page-title">相册</h1>
        <p class="page-desc">记录里留下的照片，来自 ${postsWithImages.length} 篇记录。</p>
      </header>
      ${postsWithImages.map(function (post) {
        return `
          <section class="gallery-group">
            <div class="gallery-group-head">
              <div>
                <h2 class="gallery-group-title">${esc(post.title)}</h2>
                <div class="gallery-group-meta">${esc(post.dateLabel)}${post.location ? ' · ' + esc(post.location) : ''} · ${post.images.length} 张照片</div>
              </div>
              <a class="text-link" href="article.html?id=${encodeURIComponent(post.id)}">查看记录 →</a>
            </div>
            <div class="photo-wall">
              ${post.images.map(function (image) {
                const lightboxIndex = gallery.findIndex(function (item) { return item.imageId === image.id; });
                return `<button class="photo-button" type="button" data-lightbox-index="${lightboxIndex}" aria-label="查看照片：${esc(image.alt)}"><img src="${esc(image.thumb)}" alt="${esc(image.alt)}" loading="lazy"></button>`;
              }).join('')}
            </div>
          </section>
        `;
      }).join('')}
    `;

    setLightboxItems(gallery.map(function (item) {
      return { full: item.full, thumb: item.thumb, alt: item.alt, caption: item.alt };
    }));
  }

  function renderAbout() {
    const wrap = $('#aboutWrap');
    if (!wrap) return;
    document.title = "关于我｜Cao's Blog";

    const tags = (profile.tags || []).map(function (tag) {
      return `<span class="tag-pill">#${esc(tag)}</span>`;
    }).join('');
    const contactRows = [];
    if (profile.email) {
      contactRows.push(`<div class="info-row"><span class="info-label">邮箱</span><span class="info-value"><a href="mailto:${esc(profile.email)}">${esc(profile.email)}</a></span></div>`);
    }
    if (profile.qq) {
      contactRows.push(`<div class="info-row"><span class="info-label">QQ</span><span class="info-value">${esc(profile.qq)}</span></div>`);
    }
    if (profile.location) {
      contactRows.push(`<div class="info-row"><span class="info-label">所在地</span><span class="info-value">${esc(profile.location)}</span></div>`);
    }

    const strip = gallery.length >= 4
      ? [0, Math.floor(gallery.length / 3), Math.floor(gallery.length * 2 / 3), gallery.length - 1]
      : gallery.map(function (_, index) { return index; });
    const stripImages = strip.map(function (index) {
      const item = gallery[index];
      return item ? `<a href="gallery.html" aria-label="查看相册"><img src="${esc(item.thumb)}" alt="${esc(item.alt)}" loading="lazy"></a>` : '';
    }).join('');

    wrap.innerHTML = `
      <section class="about-hero">
        <img class="about-avatar" src="${esc(profile.avatar)}" alt="${esc(profile.name)}的头像">
        <div class="about-copy">
          <p class="page-kicker">ABOUT ME</p>
          <h1 class="about-name">${esc(profile.name)}</h1>
          <p class="about-bio">${esc(profile.bio)}</p>
          <p class="about-meta">${esc(profile.headline)}${profile.location ? ' · ' + esc(profile.location) : ''}${profile.latin ? ' · ' + esc(profile.latin) : ''}</p>
          ${tags ? `<div class="about-chips">${tags}</div>` : ''}
        </div>
      </section>
      <div class="about-grid">
        <section class="card about-card">
          <h2>关于我</h2>
          <p>${esc(profile.bio)}</p>
          <p>这里是 Cao's Blog。记录生活、游戏与锻炼，也把走过的路和遇见的人留在这里。</p>
          <div class="about-actions">
            <a class="btn btn-primary" href="articles.html">看文章</a>
            <a class="btn" href="gallery.html">看相册</a>
          </div>
        </section>
        <section class="card about-card">
          <h2>联系我</h2>
          <div class="info-list">${contactRows.join('') || '<p>暂时没有公开联系方式。</p>'}</div>
        </section>
        <section class="card about-card">
          <h2>这个网站</h2>
          <p>目前共有 ${posts.length} 篇记录和 ${gallery.length} 张照片。网站是一个纯静态页面，所有内容都放在自己的空间里。</p>
          <p>以后也会继续在这里更新。</p>
        </section>
        <section class="card about-card">
          <h2>照片</h2>
          <div class="about-strip">${stripImages || '<p>还没有照片。</p>'}</div>
          <div class="about-actions"><a class="btn" href="gallery.html">进入相册 →</a></div>
        </section>
      </div>
    `;
  }

  function init() {
    renderTopbar();
    renderRail();
    renderFooter();
    renderLightboxShell();
    setupTheme();
    setupMenu();
    setupLightbox();

    if (PAGE === 'home') {
      renderHome();
    } else if (PAGE === 'articles') {
      renderArticles();
    } else if (PAGE === 'article') {
      renderArticle();
    } else if (PAGE === 'gallery') {
      renderGallery();
    } else if (PAGE === 'about') {
      renderAbout();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
