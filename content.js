// Content script logic
let currentLang = 'en';

// Observe changes for dynamic content
const observer = new MutationObserver((mutations) => {
    if (currentLang !== 'en') {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                translateSubtree(node, currentLang);
            });
        });
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'translate') {
        currentLang = request.targetLang;
        applyTranslation(currentLang);
    } else if (request.action === 'translateSelection') {
        translateSelection(request.text, request.targetLang);
    }
});

async function translateSelection(text, lang) {
    const translated = await TranslationEngine.translate(text, lang);
    alert(`Zulfi Translation (${lang}):\n\n${translated}`);
}

async function applyTranslation(lang) {
    showProgress();
    // Set page direction
    if (lang === 'ur' || lang === 'ar') {
        document.documentElement.setAttribute('dir', 'rtl');
        document.body.classList.add('zulfi-rtl');
    } else {
        document.documentElement.setAttribute('dir', 'ltr');
        document.body.classList.remove('zulfi-rtl');
    }

    // Translate entire page
    await translateSubtree(document.body, lang);

    // Start observing if not already
    observer.observe(document.body, { childList: true, subtree: true });
    hideProgress();
}

function showProgress() {
    let loader = document.getElementById('zulfi-loader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'zulfi-loader';
        loader.innerHTML = `
            <div class="zulfi-spinner"></div>
            <span>Translating with Zulfi...</span>
        `;
        document.body.appendChild(loader);
    }
    loader.style.display = 'flex';
}

function hideProgress() {
    const loader = document.getElementById('zulfi-loader');
    if (loader) loader.style.display = 'none';
}

async function translateSubtree(rootNode, lang) {
    if (lang === 'en' && document.documentElement.getAttribute('dir') === 'ltr') return;

    const walker = document.createTreeWalker(
        rootNode,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: (node) => {
                if (node.parentElement.tagName === 'SCRIPT' ||
                    node.parentElement.tagName === 'STYLE' ||
                    node.parentElement.hasAttribute('data-zulfi-translated')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        },
        false
    );

    let node;
    const nodesToTranslate = [];
    while (node = walker.nextNode()) {
        if (node.textContent.trim().length > 0) {
            nodesToTranslate.push(node);
        }
    }

    // Process nodes in batches to avoid overwhelming the API and UI
    const batchSize = 10;
    for (let i = 0; i < nodesToTranslate.length; i += batchSize) {
        const batch = nodesToTranslate.slice(i, i + batchSize);
        await Promise.all(batch.map(async (textNode) => {
            const originalText = textNode.textContent;
            const translatedText = await TranslationEngine.translate(originalText, lang);
            textNode.textContent = translatedText;
            textNode.parentElement.setAttribute('data-zulfi-translated', 'true');
        }));
    }
}

// Initial check on load
chrome.storage.local.get(['selectedLang'], (result) => {
    if (window.location.pathname.toLowerCase().endsWith('.pdf')) {
        showPdfOverlay();
    } else if (result.selectedLang && result.selectedLang !== 'en') {
        currentLang = result.selectedLang;
        applyTranslation(currentLang);
    }
});

function showPdfOverlay() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #0f172a;
        color: #fbbf24;
        padding: 15px 25px;
        border-radius: 12px;
        z-index: 10000;
        box-shadow: 0 10px 25px rgba(0,0,0,0.5);
        border: 1px solid #fbbf24;
        font-family: sans-serif;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 10px;
    `;
    overlay.innerHTML = `
        <img src="${chrome.runtime.getURL('icons/icon16.png')}" style="width: 16px; height: 16px;">
        <span>Translate PDF with Zulfi?</span>
    `;
    overlay.onclick = () => {
        const viewerUrl = chrome.runtime.getURL('pdf-viewer/viewer.html') + '?url=' + encodeURIComponent(window.location.href);
        window.location.href = viewerUrl;
    };
    document.body.appendChild(overlay);
}
