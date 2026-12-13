import './style.css';
import zhCN from './locales/zh-CN.js';

const supportedLocales = ['en-US', 'zh-CN', 'zh-TW', 'ja', 'ko', 'es', 'ru', 'fr', 'de', 'it'];
const fallbackLocale = 'zh-CN';
const storageKeyLocale = 'doc_locale';
const localeNames = {
    'en-US': 'English',
    'zh-CN': '简体中文',
    'zh-TW': '繁體中文',
    'ja': '日本語',
    'ko': '한국어',
    'es': 'Español',
    'ru': 'Русский',
    'fr': 'Français',
    'de': 'Deutsch',
    'it': 'Italiano',
};

const localeModules = import.meta.glob(['./locales/*.js', '!./locales/zh-CN.js']);
const messages = { 'zh-CN': zhCN };
const getMessage = (locale, key) => messages[locale][key] ?? zhCN[key];

const themeSettings = ['auto', 'light', 'dark'];
const storageKeyTheme = 'doc_theme';
const themeIconIds = {
    auto: 'icon-monitor',
    light: 'icon-sun',
    dark: 'icon-moon',
};
const systemThemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

const matchLocale = lang => {
    if (!lang) return null;
    if (supportedLocales.includes(lang)) return lang;
    const [base, ...subtags] = lang.toLowerCase().split('-');
    if (base === 'zh') {
        if (subtags.includes('hans')) return 'zh-CN';
        const isTraditional = subtags.some(tag => ['hant', 'tw', 'hk', 'mo'].includes(tag));
        return isTraditional ? 'zh-TW' : 'zh-CN';
    }
    return supportedLocales.find(item => item.split('-')[0] === base) || null;
};

const normalizeLocale = value => {
    if (!value || value === 'auto') return null;
    return matchLocale(value);
};

const getStoredLocale = () => {
    const stored = localStorage.getItem(storageKeyLocale);
    if (stored === 'auto') {
        localStorage.removeItem(storageKeyLocale);
        return null;
    }
    return normalizeLocale(stored);
};

const setStoredLocale = value => {
    if (!value) {
        localStorage.removeItem(storageKeyLocale);
        return;
    }
    localStorage.setItem(storageKeyLocale, value);
};

const detectLocale = () => {
    const candidates = Array.from(new Set([navigator.language, ...(navigator.languages || [])].filter(Boolean)));
    for (const lang of candidates) {
        const match = matchLocale(lang);
        if (match) return match;
    }
    return fallbackLocale;
};

const resolveLocale = stored => stored || detectLocale();

const langPicker = document.getElementById('lang-picker');
const langToggle = document.getElementById('lang-toggle');
const langMenu = document.getElementById('lang-menu');

const setMenuVisible = visible => {
    if (!langMenu) return;
    langMenu.classList.toggle('hidden', !visible);
    langToggle.setAttribute('aria-expanded', String(visible));
};

const updateMenu = locale => {
    if (!langToggle || !langMenu) return;
    document.getElementById('lang-toggle-label').textContent = localeNames[locale];
    langToggle.title = getMessage(locale, 'lang.label');
    langMenu.innerHTML = '';
    supportedLocales.forEach(loc => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.lang = loc;
        button.textContent = localeNames[loc] || loc;
        button.className = 'w-full px-3 py-2 text-left text-sm text-neutral-300 hover:bg-white/10 hover:text-white';
        if (loc === locale) {
            button.className += ' text-white';
        }
        langMenu.appendChild(button);
    });
};

const applyI18n = locale => {
    document.documentElement.lang = locale;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        const value = getMessage(locale, key);
        if (!value) return;
        const attr = el.dataset.i18nAttr;
        const mode = el.dataset.i18nMode;
        if (attr) {
            el.setAttribute(attr, value);
            return;
        }
        if (mode === 'html') {
            el.innerHTML = value;
            return;
        }
        el.textContent = value;
    });
};

let currentLocale = fallbackLocale;
let requestedLocale;

const applyLocaleSetting = async stored => {
    const locale = resolveLocale(stored);
    requestedLocale = locale;
    if (!messages[locale]) {
        const module = await localeModules[`./locales/${locale}.js`]();
        messages[locale] = module.default;
        if (requestedLocale !== locale) return;
    }
    currentLocale = locale;
    applyI18n(locale);
    updateMenu(locale);
    updateThemeControls();
};

const themePicker = document.getElementById('theme-picker');
const themeToggle = document.getElementById('theme-toggle');
const themeToggleIcon = document.getElementById('theme-toggle-icon');
const themeToggleLabel = document.getElementById('theme-toggle-label');
const themeMenu = document.getElementById('theme-menu');

const getStoredThemeSetting = () => {
    const stored = localStorage.getItem(storageKeyTheme);
    if (themeSettings.includes(stored)) return stored;
    localStorage.removeItem(storageKeyTheme);
    return 'auto';
};

const setStoredThemeSetting = setting => {
    if (setting === 'auto') {
        localStorage.removeItem(storageKeyTheme);
        return;
    }
    localStorage.setItem(storageKeyTheme, setting);
};

const resolveTheme = setting => {
    if (setting === 'auto') return systemThemeMedia.matches ? 'dark' : 'light';
    return setting;
};

const createThemeMenuIcon = (iconId, className = 'h-4 w-4 shrink-0') => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    svg.setAttribute('class', className);
    svg.setAttribute('aria-hidden', 'true');
    use.setAttribute('href', `#${iconId}`);
    svg.appendChild(use);
    return svg;
};

let currentThemeSetting = getStoredThemeSetting();

const setThemeMenuVisible = visible => {
    if (!themeMenu || !themeToggle) return;
    themeMenu.classList.toggle('hidden', !visible);
    themeToggle.setAttribute('aria-expanded', String(visible));
};

const updateThemeControls = () => {
    const currentLabel = getMessage(currentLocale, `theme.${currentThemeSetting}`);
    if (themeToggleIcon) {
        themeToggleIcon.setAttribute('href', `#${themeIconIds[currentThemeSetting]}`);
    }
    if (themeToggleLabel) {
        themeToggleLabel.textContent = currentLabel;
    }
    if (themeToggle) {
        themeToggle.setAttribute('aria-label', getMessage(currentLocale, 'theme.label'));
        themeToggle.title = currentLabel;
    }
    if (!themeMenu) return;

    themeMenu.innerHTML = '';
    themeSettings.forEach(setting => {
        const isActive = setting === currentThemeSetting;
        const button = document.createElement('button');
        const label = document.createElement('span');

        button.type = 'button';
        button.dataset.themeSetting = setting;
        button.setAttribute('role', 'menuitemradio');
        button.setAttribute('aria-checked', String(isActive));
        button.className =
            'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-neutral-300 hover:bg-white/10 hover:text-white';
        if (isActive) {
            button.className += ' bg-white/10 text-white';
        }

        label.className = 'flex-1';
        label.textContent = getMessage(currentLocale, `theme.${setting}`);
        button.append(createThemeMenuIcon(themeIconIds[setting]), label);
        if (isActive) button.appendChild(createThemeMenuIcon('icon-check', 'size-3 shrink-0'));
        themeMenu.appendChild(button);
    });
};

const applyThemeSetting = setting => {
    currentThemeSetting = themeSettings.includes(setting) ? setting : 'auto';
    const theme = resolveTheme(currentThemeSetting);
    const root = document.documentElement;
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    root.dataset.theme = theme;
    root.dataset.themeSetting = currentThemeSetting;
    root.style.colorScheme = theme;
    if (themeColorMeta) {
        themeColorMeta.content = theme === 'dark' ? '#0a0a0a' : '#fafafa';
    }
    updateThemeControls();
};

applyThemeSetting(currentThemeSetting);
const initialLocale = applyLocaleSetting(getStoredLocale());

if (themeToggle && themeMenu) {
    themeToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const shouldOpen = themeMenu.classList.contains('hidden');
        setMobileMenuVisible(false);
        setMenuVisible(false);
        setThemeMenuVisible(shouldOpen);
    });

    themeMenu.addEventListener('click', event => {
        const button = event.target.closest('button[data-theme-setting]');
        if (!button) return;
        setStoredThemeSetting(button.dataset.themeSetting);
        applyThemeSetting(button.dataset.themeSetting);
        setThemeMenuVisible(false);
    });

    document.addEventListener('click', event => {
        if (!themePicker?.contains(event.target)) {
            setThemeMenuVisible(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            setThemeMenuVisible(false);
        }
    });
}

systemThemeMedia.addEventListener('change', () => {
    if (currentThemeSetting === 'auto') {
        applyThemeSetting('auto');
    }
});

if (langToggle && langMenu) {
    langToggle.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        const shouldOpen = langMenu.classList.contains('hidden');
        setMobileMenuVisible(false);
        setThemeMenuVisible(false);
        setMenuVisible(shouldOpen);
    });

    langMenu.addEventListener('click', event => {
        const button = event.target.closest('button[data-lang]');
        if (!button) return;
        const detected = detectLocale();
        const nextLocale = normalizeLocale(button.dataset.lang) || detected;
        const stored = nextLocale === detected ? null : nextLocale;
        setStoredLocale(stored);
        applyLocaleSetting(stored);
        setMenuVisible(false);
    });

    document.addEventListener('click', event => {
        if (!langPicker) return;
        if (!langPicker.contains(event.target)) {
            setMenuVisible(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            setMenuVisible(false);
        }
    });
}

// 页面路由
const pages = ['home', 'privacy', 'guide', 'changelog'];
const navLinks = document.querySelectorAll('nav a[data-page]');
const navMenuBtn = document.getElementById('nav-menu-btn');
const navMobileMenu = document.getElementById('nav-mobile-menu');
const supportModal = document.getElementById('support-modal');
const supportModalPanel = document.getElementById('support-modal-panel');
const supportModalClose = document.getElementById('support-modal-close');
const supportOpenButtons = document.querySelectorAll('[data-support-open]');
const supportParamValue = new URLSearchParams(location.search).get('support');

const setMobileMenuVisible = visible => {
    navMobileMenu.classList.toggle('hidden', !visible);
    navMenuBtn.setAttribute('aria-expanded', String(visible));
};

const setSupportVisible = visible => {
    if (!supportModal) return;
    supportModal.classList.toggle('hidden', !visible);
    document.body.classList.toggle('overflow-hidden', visible);
    scheduleSlide();
};

const shouldOpenSupportOnLoad =
    supportParamValue !== null &&
    supportParamValue !== '0' &&
    supportParamValue.toLowerCase() !== 'false';

const clearSupportParam = () => {
    const url = new URL(location.href);
    url.searchParams.delete('support');
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    history.replaceState(null, '', nextUrl);
};

let manualDownloadRequest;

const loadManualDownloadLinks = async () => {
    const response = await fetch('https://api.github.com/repos/dufu1991/youran-tab/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) return;

    const { tag_name, assets } = await response.json();
    const version = tag_name.replace(/^v/, '');

    document.querySelectorAll('[data-manual-zip]').forEach(link => {
        const filename = `youran-tab-${link.dataset.manualZip}-${version}.zip`;
        const asset = assets.find(asset => asset.name === filename && asset.state === 'uploaded');
        if (asset) link.href = asset.browser_download_url;
    });
};

const loadChangelog = async () => {
    const { default: html } = await import('./changelog.js');
    document.getElementById('changelog-content').innerHTML = html;
};

let changelogRequest;

const showPage = (pageId, sectionId) => {
    pages.forEach(id => {
        const el = document.getElementById(`page-${id}`);
        if (el) el.classList.toggle('hidden', id !== pageId);
    });
    navLinks.forEach(link => {
        const isActive = link.dataset.page === pageId;
        link.classList.toggle('text-white', isActive);
        link.classList.toggle('text-neutral-400', !isActive);
    });
    if (pageId === 'changelog') changelogRequest ??= loadChangelog();
    if (pageId === 'guide') {
        manualDownloadRequest ??= loadManualDownloadLinks().catch(() => {});
    }
    const section = sectionId && document.getElementById(sectionId);
    if (section && document.getElementById(`page-${pageId}`)?.contains(section)) {
        section.scrollIntoView();
        section.focus({ preventScroll: true });
        return;
    }
    window.scrollTo(0, 0);
};

const handleHash = () => {
    const [page, sectionId] = location.hash.slice(1).split('/');
    const pageId = pages.includes(page) ? page : 'home';
    showPage(pageId, sectionId);
};

navLinks.forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const pageId = link.dataset.page;
        history.pushState(null, '', `#${pageId === 'home' ? '' : pageId}`);
        showPage(pageId);
        setMobileMenuVisible(false);
    });
});

if (navMenuBtn && navMobileMenu) {
    navMenuBtn.addEventListener('click', () => {
        setMobileMenuVisible(navMobileMenu.classList.contains('hidden'));
    });
}

supportOpenButtons.forEach(button => {
    button.addEventListener('click', event => {
        event.preventDefault();
        setSupportVisible(true);
        setMobileMenuVisible(false);
    });
});

supportModalClose?.addEventListener('click', () => {
    setSupportVisible(false);
});

supportModal?.addEventListener('click', event => {
    if (supportModalPanel?.contains(event.target)) return;
    setSupportVisible(false);
});

window.addEventListener('hashchange', handleHash);
handleHash();
if (location.hash.includes('/')) initialLocale.then(handleHash);

// 优先展示当前浏览器的安装入口
const preferredStore = /Edg\//.test(navigator.userAgent) ? 'edge' : /Firefox\//.test(navigator.userAgent) ? 'firefox' : 'chrome';
document.querySelectorAll(`[data-store="${preferredStore}"]`).forEach(link => link.classList.add('preferred'));

const carousel = document.getElementById('hero-carousel');
const showcase = document.getElementById('hero-showcase');
const autoplay = document.getElementById('hero-autoplay');
const zoom = document.getElementById('hero-zoom');
const tabs = [...carousel.querySelectorAll('[data-hero-tab]')];
const descriptions = carousel.querySelectorAll('[data-hero-desc]');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const previewViewport = lightbox.querySelector('.preview-viewport');
const previewScale = document.getElementById('preview-scale');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let activeIndex = 0;
let requestedIndex = 0;
let inView = false;
let timer;

const scheduleSlide = () => {
    clearTimeout(timer);
    if (!inView || document.hidden || lightbox.open || !supportModal.classList.contains('hidden')) return;
    if (autoplay.getAttribute('aria-pressed') !== 'true' || showcase.matches(':hover')) return;
    timer = setTimeout(() => showSlide((activeIndex + 1) % tabs.length), 6500);
};

const setAutoplay = enabled => {
    autoplay.setAttribute('aria-pressed', String(enabled));
    scheduleSlide();
};

// 等下一张截图解码后再替换，快速切换时只展示最后一次选择
const showSlide = async index => {
    requestedIndex = index;
    if (index === activeIndex) return;
    const theme = tabs[index].dataset.heroTab;
    const image = new Image();
    image.src = `/screenshots/${theme}.webp`;
    const decoded = await image.decode().then(() => true, () => false);
    if (requestedIndex !== index) return;
    if (!decoded) {
        setAutoplay(false);
        return;
    }
    image.dataset.i18n = `themes.${theme}.title`;
    image.dataset.i18nAttr = 'alt';
    image.alt = getMessage(currentLocale, image.dataset.i18n);
    showcase.replaceChildren(image);
    activeIndex = index;
    tabs.forEach((tab, i) => {
        tab.setAttribute('aria-pressed', String(i === index));
        descriptions[i].classList.toggle('is-active', i === index);
    });
    scheduleSlide();
};

tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
        setAutoplay(false);
        showSlide(index);
    });
    tab.addEventListener('keydown', event => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
        tabs[next].focus();
        tabs[next].click();
    });
});

const setPreviewScale = enlarged => {
    previewScale.setAttribute('aria-pressed', String(enlarged));
    lightbox.classList.toggle('is-enlarged', enlarged);
};

// 竖屏优先展示截图中间的内容，横向滚动可以查看两侧
new ResizeObserver(() => {
    if (!lightbox.open) return;
    previewViewport.scrollLeft = (previewViewport.scrollWidth - previewViewport.clientWidth) / 2;
    previewViewport.scrollTop = (previewViewport.scrollHeight - previewViewport.clientHeight) / 2;
}).observe(lightboxImg);

const enlargePreview = () => {
    const image = showcase.querySelector('img');
    lightboxImg.src = image.src;
    lightboxImg.alt = image.alt;
    document.getElementById('preview-title').textContent = image.alt;
    setPreviewScale(matchMedia('(orientation: portrait)').matches);
    lightbox.showModal();
    scheduleSlide();
};

showcase.addEventListener('click', enlargePreview);
zoom.addEventListener('click', enlargePreview);
previewScale.addEventListener('click', () => setPreviewScale(!lightbox.classList.contains('is-enlarged')));
document.getElementById('preview-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
    if (event.target === lightbox || (event.target === lightboxImg && !previewScale.getClientRects().length)) {
        lightbox.close();
    }
});
lightbox.addEventListener('close', scheduleSlide);
autoplay.addEventListener('click', () => setAutoplay(autoplay.getAttribute('aria-pressed') !== 'true'));
setAutoplay(!reducedMotion.matches && !navigator.connection?.saveData);
reducedMotion.addEventListener('change', () => setAutoplay(!reducedMotion.matches));
showcase.addEventListener('mouseenter', scheduleSlide);
showcase.addEventListener('mouseleave', scheduleSlide);
document.addEventListener('visibilitychange', scheduleSlide);
new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= 0.2;
    scheduleSlide();
}, { threshold: 0.2 }).observe(showcase);

if (shouldOpenSupportOnLoad) {
    setSupportVisible(true);
    clearSupportParam();
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        setSupportVisible(false);
        setMobileMenuVisible(false);
    }
});
