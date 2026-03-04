// Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "translateSelection",
        title: "Translate selection with Zulfi",
        contexts: ["selection"]
    });

    chrome.contextMenus.create({
        id: "translatePageUrdu",
        title: "Translate Page to Urdu",
        contexts: ["page"]
    });

    chrome.contextMenus.create({
        id: "translatePageArabic",
        title: "Translate Page to Arabic",
        contexts: ["page"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    let lang = 'en';
    if (info.menuItemId === 'translatePageUrdu') lang = 'ur';
    if (info.menuItemId === 'translatePageArabic') lang = 'ar';

    if (info.menuItemId === 'translateSelection') {
        chrome.tabs.sendMessage(tab.id, {
            action: 'translateSelection',
            text: info.selectionText,
            targetLang: 'ur' // Default to Urdu for quick selection translate
        });
    } else {
        chrome.tabs.sendMessage(tab.id, {
            action: 'translate',
            targetLang: lang
        });
    }
});
