document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('.lang-btn');
    const activeLangDisplay = document.getElementById('active-lang');

    // Load saved language
    chrome.storage.local.get(['selectedLang'], (result) => {
        const lang = result.selectedLang || 'en';
        updateUI(lang);
    });

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            
            // Save language
            chrome.storage.local.set({ selectedLang: lang }, () => {
                updateUI(lang);
                
                // Communicate with content script
                chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                    if (tabs[0]) {
                        chrome.tabs.sendMessage(tabs[0].id, { 
                            action: 'translate', 
                            targetLang: lang 
                        });
                    }
                });
            });
        });
    });

    function updateUI(lang) {
        const langMap = {
            'en': 'English',
            'ur': 'Urdu (اردو)',
            'ar': 'Arabic (العربية)'
        };
        
        activeLangDisplay.textContent = langMap[lang];
        
        buttons.forEach(btn => {
            if (btn.getAttribute('data-lang') === lang) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
});
