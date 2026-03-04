document.addEventListener('DOMContentLoaded', () => {
    const urduFontSelect = document.getElementById('urdu-font');
    const themeSelect = document.getElementById('theme');
    const saveBtn = document.getElementById('save');

    // Load saved settings
    chrome.storage.local.get(['urduFont', 'theme'], (result) => {
        if (result.urduFont) urduFontSelect.value = result.urduFont;
        if (result.theme) themeSelect.value = result.theme;
    });

    saveBtn.addEventListener('click', () => {
        const urduFont = urduFontSelect.value;
        const theme = themeSelect.value;

        chrome.storage.local.set({ urduFont, theme }, () => {
            alert('Settings saved!');
            // Broadcast changes if needed
        });
    });
});
