// Ramez Sinno - 2026 Bilingual (AR/EN) Interactive Digital Card Script

const DEFAULT_DATA = {
    email: 'ramezsinno.co@yahoo.com',
    phone: '00966540090500',
    whatsapp: '00966540090500',
    qrCode: '',
    ar: {
        pageTitle: 'Ramez Sinno | شركة رامز سنو للمقاولات',
        name: 'Ramez Sinno',
        company: 'شركة رامز سنو للمقاولات',
        addressLabel: 'العنوان (المقر الرئيسي)',
        addressValue: 'جدة',
        statusBadge: 'بطاقة موثقة',
        phoneLabel: 'الجوال',
        whatsappLabel: 'الواتساب',
        emailLabel: 'البريد الإلكتروني',
        vcardBtnText: 'تحميل vCard',
        footer: 'شركة رامز سنو للمقاولات © 2026 | البطاقة الرقمية'
    },
    en: {
        pageTitle: 'Ramez Sinno | Ramez Sinno Contracting Co.',
        name: 'Ramez Sinno',
        company: 'Ramez Sinno Contracting Co.',
        addressLabel: 'Address (Headquarters)',
        addressValue: 'Jeddah',
        statusBadge: 'Verified Card',
        phoneLabel: 'Mobile',
        whatsappLabel: 'WhatsApp',
        emailLabel: 'Email',
        vcardBtnText: 'Save vCard',
        footer: 'Ramez Sinno Contracting Co. © 2026 | Digital Card'
    }
};

const UI_STRINGS = {
    ar: {
        langBtnText: 'EN',
        langBtnTitle: 'Switch to English',
        qrBtnTitle: 'رمز QR',
        shareBtnTitle: 'مشاركة الكارت',
        themeBtnTitle: 'تغيير المظهر',
        logoAriaLabel: 'شعار شركة رامز سنو للمقاولات RS',
        quickPhone: 'اتصال',
        quickPhoneTitle: 'اتصال هاتفي',
        quickWhatsapp: 'واتساب',
        quickWhatsappTitle: 'تواصل عبر الواتساب',
        quickEmail: 'البريد',
        quickEmailTitle: 'إرسال بريد',
        copyPhoneTitle: 'نسخ رقم الجوال',
        copyWhatsappTitle: 'نسخ رقم الواتساب',
        copyEmailTitle: 'نسخ البريد',
        copyAddressTitle: 'نسخ العنوان',
        qrModalTitle: 'امسح الكود للتواصل',
        qrModalDesc: 'امسح الكاميرا لفتح البطاقة الرقمية فوراً',
        qrDownloadBtn: 'تحميل QR',
        qrModalClose: 'إغلاق',
        qrImageAlt: 'رمز QR للتواصل',
        copyLabels: {
            'phone-val': 'رقم الجوال',
            'whatsapp-val': 'رقم الواتساب',
            'email-val': 'البريد الإلكتروني',
            'address-val': 'العنوان'
        },
        copySuccess: (label) => `تم نسخ ${label} بنجاح!`,
        copyError: 'تعذر النسخ تلقائياً',
        shareCopied: 'تم نسخ رابط الكارت للحافظة!',
        vcardSuccess: (name) => `تم تحميل كارت ${name} (vCard) بنجاح!`,
        qrDownloaded: 'تم تحميل صورة QR بنجاح!'
    },
    en: {
        langBtnText: 'AR',
        langBtnTitle: 'التبديل للعربية',
        qrBtnTitle: 'QR Code',
        shareBtnTitle: 'Share Card',
        themeBtnTitle: 'Toggle Theme',
        logoAriaLabel: 'Ramez Sinno Contracting Co. RS Logo',
        quickPhone: 'Call',
        quickPhoneTitle: 'Call Mobile',
        quickWhatsapp: 'WhatsApp',
        quickWhatsappTitle: 'Chat on WhatsApp',
        quickEmail: 'Email',
        quickEmailTitle: 'Send Email',
        copyPhoneTitle: 'Copy Mobile Number',
        copyWhatsappTitle: 'Copy WhatsApp Number',
        copyEmailTitle: 'Copy Email',
        copyAddressTitle: 'Copy Address',
        qrModalTitle: 'Scan to Connect',
        qrModalDesc: 'Scan with your camera to open the digital card instantly',
        qrDownloadBtn: 'Download QR',
        qrModalClose: 'Close',
        qrImageAlt: 'Contact QR Code',
        copyLabels: {
            'phone-val': 'Mobile number',
            'whatsapp-val': 'WhatsApp number',
            'email-val': 'Email address',
            'address-val': 'Address'
        },
        copySuccess: (label) => `${label} copied successfully!`,
        copyError: 'Failed to copy automatically',
        shareCopied: 'Card link copied to clipboard!',
        vcardSuccess: (name) => `${name} vCard downloaded successfully!`,
        qrDownloaded: 'QR code image downloaded successfully!'
    }
};

let rawData = structuredClone(DEFAULT_DATA);
let currentLang = 'ar';
let elements = {};
let generatedQrDataUrl = '';
const QR_CACHE_PREFIX = 'ramez_qr_cache_v1_';
const qrMemoryCache = {};
let cachedLogoPromise = null;

document.addEventListener('DOMContentLoaded', () => {
    const urlLang = new URLSearchParams(window.location.search).get('lang');
    const savedLang = localStorage.getItem('ramez_lang');
    currentLang = (urlLang === 'en' || urlLang === 'ar')
        ? urlLang
        : (savedLang === 'en' ? 'en' : 'ar');

    const savedTheme = localStorage.getItem('ramez_theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        const icon = document.getElementById('dark-mode-icon');
        if (icon) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        }
    }

    init3DTilt();
    renderCard();

    fetch('data.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`فشل في تحميل ملف JSON: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            rawData = normalizeData(data);
            renderCard();
        })
        .catch(error => {
            console.warn('تم استخدام البيانات الافتراضية:', error);
            rawData = structuredClone(DEFAULT_DATA);
            renderCard();
        });
});

function normalizeData(data) {
    return {
        email: data.email !== undefined ? data.email : DEFAULT_DATA.email,
        phone: data.phone !== undefined ? data.phone : DEFAULT_DATA.phone,
        whatsapp: data.whatsapp !== undefined ? data.whatsapp : DEFAULT_DATA.whatsapp,
        qrCode: data.qrCode !== undefined ? data.qrCode : DEFAULT_DATA.qrCode,
        ar: {
            ...DEFAULT_DATA.ar,
            ...(data.ar || {})
        },
        en: {
            ...DEFAULT_DATA.en,
            ...(data.en || {})
        }
    };
}

function normalizePhoneForTel(raw) {
    const digits = (raw || '').replace(/[^\d+]/g, '');
    if (digits.startsWith('00')) return `+${digits.slice(2)}`;
    return digits;
}

function normalizePhoneForWhatsApp(raw) {
    const digits = (raw || '').replace(/[^\d]/g, '');
    return digits.startsWith('00') ? digits.slice(2) : digits;
}

function updateChannel(quickId, cardId, valueId, href, displayText) {
    const isActive = Boolean(displayText && displayText.trim());
    const quickEl = document.getElementById(quickId);
    const cardEl = document.getElementById(cardId);
    const valueEl = document.getElementById(valueId);

    if (quickEl) {
        quickEl.style.display = isActive ? '' : 'none';
        if (isActive) quickEl.href = href;
    }
    if (cardEl) {
        cardEl.style.display = isActive ? '' : 'none';
    }
    if (valueEl && isActive) {
        valueEl.href = href;
        valueEl.textContent = displayText;
    }
}

function renderCard() {
    const langData = rawData[currentLang] || DEFAULT_DATA[currentLang];
    const ui = UI_STRINGS[currentLang] || UI_STRINGS.ar;

    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.title = langData.pageTitle;

    elements = {
        name: langData.name,
        company: langData.company,
        addressValue: langData.addressValue,
        email: (rawData.email || '').trim(),
        phone: (rawData.phone || '').trim(),
        whatsapp: (rawData.whatsapp || '').trim(),
        qrCode: (rawData.qrCode || '').trim(),
        statusBadge: langData.statusBadge,
        phoneLabel: langData.phoneLabel,
        whatsappLabel: langData.whatsappLabel,
        emailLabel: langData.emailLabel,
        addressLabel: langData.addressLabel,
        vcardBtnText: langData.vcardBtnText,
        footer: langData.footer
    };

    // Update Profile & Labels
    updateTextContent('name', elements.name);
    updateTextContent('company', elements.company);
    updateTextContent('footer-text', elements.footer);
    updateTextContent('status-text', elements.statusBadge);
    updateTextContent('label-phone', elements.phoneLabel);
    updateTextContent('label-whatsapp', elements.whatsappLabel);
    updateTextContent('label-email', elements.emailLabel);
    updateTextContent('label-address', elements.addressLabel);
    updateTextContent('vcard-btn-text', elements.vcardBtnText);

    // Update Static UI Strings & Tooltips
    updateTextContent('lang-btn-text', ui.langBtnText);
    setAttr('lang-btn', 'title', ui.langBtnTitle);
    setAttr('qr-btn', 'title', ui.qrBtnTitle);
    setAttr('share-btn', 'title', ui.shareBtnTitle);
    setAttr('theme-btn', 'title', ui.themeBtnTitle);
    setAttr('logo', 'aria-label', ui.logoAriaLabel);

    updateTextContent('quick-phone-text', ui.quickPhone);
    setAttr('quick-phone', 'title', ui.quickPhoneTitle);
    updateTextContent('quick-whatsapp-text', ui.quickWhatsapp);
    setAttr('quick-whatsapp', 'title', ui.quickWhatsappTitle);
    updateTextContent('quick-email-text', ui.quickEmail);
    setAttr('quick-email', 'title', ui.quickEmailTitle);

    setAttr('copy-phone-btn', 'title', ui.copyPhoneTitle);
    setAttr('copy-whatsapp-btn', 'title', ui.copyWhatsappTitle);
    setAttr('copy-email-btn', 'title', ui.copyEmailTitle);
    setAttr('copy-address-btn', 'title', ui.copyAddressTitle);

    updateTextContent('qr-modal-title', ui.qrModalTitle);
    updateTextContent('qr-modal-desc', ui.qrModalDesc);
    updateTextContent('qr-download-btn', ui.qrDownloadBtn);
    updateTextContent('qr-modal-close-btn', ui.qrModalClose);
    setAttr('qr-image', 'alt', ui.qrImageAlt);

    // Bind Contact Channels
    const telHref = `tel:${normalizePhoneForTel(elements.phone)}`;
    const waHref = `https://wa.me/${normalizePhoneForWhatsApp(elements.whatsapp)}`;

    updateChannel('quick-phone', 'phone-card', 'phone', telHref, elements.phone);
    updateChannel('quick-whatsapp', 'whatsapp-card', 'whatsapp', waHref, elements.whatsapp);
    updateChannel('quick-email', 'email-card', 'email', `mailto:${elements.email}`, elements.email);
    updateChannel(null, 'address-card', 'address-value', 'https://maps.google.com/?q=Jeddah', elements.addressValue);
}

function buildVCardString() {
    const fullName = elements.name || 'Ramez Sinno';
    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ');
    const telNormalized = normalizePhoneForTel(elements.phone);
    const cityEn = (rawData.en && rawData.en.addressValue) || 'Jeddah';
    const companyOrg = elements.company || (rawData.en && rawData.en.company) || 'Ramez Sinno Contracting Co.';

    return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N;CHARSET=UTF-8:${lastName};${firstName};;;`,
        `FN;CHARSET=UTF-8:${fullName}`,
        `ORG;CHARSET=UTF-8:${companyOrg}`,
        elements.email ? `EMAIL;TYPE=PREF,INTERNET:${elements.email}` : '',
        telNormalized ? `TEL;TYPE=CELL,VOICE:${telNormalized}` : '',
        cityEn ? `ADR;TYPE=WORK;CHARSET=UTF-8:;;${cityEn};;;;` : '',
        'END:VCARD'
    ].filter(Boolean).join('\r\n');
}

function getCardUrl() {
    return window.location.href.split('#')[0];
}

function getCachedQR(key) {
    if (qrMemoryCache[key]) return qrMemoryCache[key];
    try {
        const stored = localStorage.getItem(QR_CACHE_PREFIX + key);
        if (stored) {
            qrMemoryCache[key] = stored;
            return stored;
        }
    } catch (_) {
        // Ignore storage errors (e.g. private browsing restrictions)
    }
    return '';
}

function setCachedQR(key, dataUrl) {
    if (!key || !dataUrl) return;
    qrMemoryCache[key] = dataUrl;
    try {
        localStorage.setItem(QR_CACHE_PREFIX + key, dataUrl);
    } catch (_) {
        // Ignore quota/storage errors
    }
}

function loadLogoImage() {
    if (cachedLogoPromise) return cachedLogoPromise;
    cachedLogoPromise = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = 'logo.png';
    });
    return cachedLogoPromise;
}

function generateLocalQRDataUrl(payload, logoImg = null) {
    if (typeof window.qrcode !== 'function') return '';
    try {
        // Use 'Q' error correction when overlaying the center logo so it scans reliably
        const eccLevel = logoImg ? 'Q' : 'L';
        const qr = window.qrcode(0, eccLevel);
        qr.addData(payload, 'Byte');
        qr.make();

        const moduleCount = qr.getModuleCount();
        const quietZone = 3;
        const targetSize = 512;
        const scale = Math.max(4, Math.floor(targetSize / (moduleCount + quietZone * 2)));
        const size = (moduleCount + quietZone * 2) * scale;

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return '';

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#060a17';

        for (let r = 0; r < moduleCount; r++) {
            for (let c = 0; c < moduleCount; c++) {
                if (qr.isDark(r, c)) {
                    ctx.fillRect((c + quietZone) * scale, (r + quietZone) * scale, scale, scale);
                }
            }
        }

        if (logoImg) {
            const center = size / 2;
            const logoDiameter = Math.round(size * 0.23);
            const backingPadding = Math.max(6, Math.round(size * 0.018));
            const backingRadius = logoDiameter / 2 + backingPadding;

            ctx.save();
            ctx.beginPath();
            ctx.arc(center, center, backingRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.beginPath();
            ctx.arc(center, center, logoDiameter / 2, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(
                logoImg,
                center - logoDiameter / 2,
                center - logoDiameter / 2,
                logoDiameter,
                logoDiameter
            );
            ctx.restore();
        }

        return canvas.toDataURL('image/png');
    } catch (err) {
        console.warn('Local QR generation failed:', err);
        return '';
    }
}

// Language Toggle
window.toggleLanguage = function () {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('ramez_lang', currentLang);
    renderCard();
};

// Helper functions
function updateTextContent(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

function setAttr(id, attr, value) {
    const el = document.getElementById(id);
    if (el) el.setAttribute(attr, value);
}

// 3D Parallax Tilt Effect
function init3DTilt() {
    const card = document.getElementById('card');
    const container = document.querySelector('.container');

    if (!card || !container) return;

    container.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const cardCenterX = rect.left + rect.width / 2;
        const cardCenterY = rect.top + rect.height / 2;

        const mouseX = e.clientX - cardCenterX;
        const mouseY = e.clientY - cardCenterY;

        const rotateX = (-mouseY / (rect.height / 2)) * 2;
        const rotateY = (mouseX / (rect.width / 2)) * 2;

        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    container.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
}

// Save vCard Functionality
window.downloadVCard = function () {
    const ui = UI_STRINGS[currentLang] || UI_STRINGS.ar;
    const vCardData = buildVCardString();

    const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeFileName = (elements.name || 'Ramez-Sinno').replace(/\s+/g, '-');
    link.download = `${safeFileName}.vcf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(ui.vcardSuccess(elements.name || 'Ramez Sinno'), 'fa-address-card');
};

// Theme Toggle
window.toggleDarkMode = function () {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');

    localStorage.setItem('ramez_theme', isLight ? 'light' : 'dark');

    const icon = document.getElementById('dark-mode-icon');
    if (icon) {
        if (isLight) {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }
};

// Copy Text Helper
window.copyText = function (type) {
    const ui = UI_STRINGS[currentLang] || UI_STRINGS.ar;
    const copyMap = {
        'phone-val': elements.phone,
        'whatsapp-val': elements.whatsapp,
        'email-val': elements.email,
        'address-val': elements.addressValue
    };

    const textToCopy = copyMap[type] || '';
    const label = ui.copyLabels[type] || '';

    if (!textToCopy) return;

    navigator.clipboard.writeText(textToCopy)
        .then(() => {
            showToast(ui.copySuccess(label), 'fa-check');
        })
        .catch(err => {
            console.error('Copy failed: ', err);
            showToast(ui.copyError, 'fa-times');
        });
};

// Share Card
window.shareCard = function () {
    const ui = UI_STRINGS[currentLang] || UI_STRINGS.ar;
    if (navigator.share) {
        navigator.share({
            title: `${elements.name} | ${elements.company}`,
            text: `${elements.addressValue}`,
            url: window.location.href
        }).catch(() => console.log('Share canceled'));
    } else {
        navigator.clipboard.writeText(window.location.href).then(() => {
            showToast(ui.shareCopied, 'fa-link');
        });
    }
};

// QR Code Modal Handlers
let activeQrRequestId = 0;

function setQRLoading(isLoading) {
    const container = document.getElementById('qr-container');
    if (!container) return;
    container.classList.toggle('loading', Boolean(isLoading));
}

function applyQRImage(qrImg, downloadBtn, src, requestId) {
    if (!qrImg || requestId !== activeQrRequestId) return;

    generatedQrDataUrl = src || '';
    if (downloadBtn) {
        downloadBtn.style.display = generatedQrDataUrl ? '' : 'none';
    }

    if (!src) {
        qrImg.removeAttribute('src');
        setQRLoading(false);
        return;
    }

    const done = () => {
        if (requestId === activeQrRequestId) setQRLoading(false);
    };

    qrImg.onload = done;
    qrImg.onerror = done;
    qrImg.src = src;

    if (qrImg.complete && qrImg.naturalWidth > 0) {
        done();
    }
}

window.openQRModal = function () {
    const modal = document.getElementById('qr-modal');
    const qrImg = document.getElementById('qr-image');
    const downloadBtn = document.getElementById('qr-download-btn');
    const requestId = ++activeQrRequestId;

    if (modal) modal.classList.add('active');
    if (!qrImg) return;

    if (elements.qrCode) {
        setQRLoading(true);
        applyQRImage(qrImg, downloadBtn, elements.qrCode, requestId);
        return;
    }

    const cardUrl = getCardUrl();
    const cachedQr = getCachedQR(cardUrl);
    if (cachedQr) {
        setQRLoading(false);
        applyQRImage(qrImg, downloadBtn, cachedQr, requestId);
        return;
    }

    // Show skeleton while loading logo.png & generating QR
    setQRLoading(true);
    if (downloadBtn) downloadBtn.style.display = 'none';

    loadLogoImage().then((logoImg) => {
        if (requestId !== activeQrRequestId) return;

        const localQr = generateLocalQRDataUrl(cardUrl, logoImg);
        if (localQr) {
            setCachedQR(cardUrl, localQr);
            applyQRImage(qrImg, downloadBtn, localQr, requestId);
        } else {
            const fallbackUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&ecc=Q&data=${encodeURIComponent(cardUrl)}`;
            applyQRImage(qrImg, downloadBtn, fallbackUrl, requestId);
        }
    });
};

window.downloadQRCode = function () {
    const ui = UI_STRINGS[currentLang] || UI_STRINGS.ar;
    if (!generatedQrDataUrl) return;

    const link = document.createElement('a');
    link.href = generatedQrDataUrl;
    link.download = 'Ramez-Sinno-QR.png';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(ui.qrDownloaded, 'fa-qrcode');
};

window.closeQRModal = function (e) {
    if (e.target.id === 'qr-modal') {
        const modal = document.getElementById('qr-modal');
        if (modal) modal.classList.remove('active');
    }
};

window.closeQRModalDirect = function () {
    const modal = document.getElementById('qr-modal');
    if (modal) modal.classList.remove('active');
};

// Toast Notifications System
function showToast(message, iconClass = 'fa-check-circle') {
    const toastContainer = document.getElementById('toast-container');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas ${iconClass}"></i> <span>${message}</span>`;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast && toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 3000);
}
