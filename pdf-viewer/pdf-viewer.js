const urlParams = new URLSearchParams(window.location.search);
const pdfUrl = urlParams.get('url');

if (pdfUrl) {
    loadPDF(pdfUrl);
}

async function loadPDF(url) {
    const loadingTask = pdfjsLib.getDocument(url);
    const pdf = await loadingTask.promise;
    const container = document.getElementById('viewer-container');

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 1.5 });

        const canvas = document.createElement('canvas');
        canvas.className = 'pdf-page';
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const context = canvas.getContext('2d');
        await page.render({ canvasContext: context, viewport }).promise;

        const pageContainer = document.createElement('div');
        pageContainer.className = 'pdf-page-container';
        pageContainer.style.position = 'relative';
        pageContainer.appendChild(canvas);

        const textLayer = document.createElement('div');
        textLayer.className = 'text-layer';
        pageContainer.appendChild(textLayer);

        const textContent = await page.getTextContent();
        pdfjsLib.renderTextLayer({
            textContent,
            container: textLayer,
            viewport,
            textDivs: []
        });

        container.appendChild(pageContainer);
    }
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const lang = btn.getAttribute('data-lang');
        const spans = document.querySelectorAll('.text-layer span');

        for (const span of spans) {
            if (lang === 'en') {
                span.style.color = 'transparent';
                if (span.dataset.original) span.textContent = span.dataset.original;
            } else {
                if (!span.dataset.original) span.dataset.original = span.textContent;
                const translated = await TranslationEngine.translate(span.textContent, lang);
                span.textContent = translated;
                span.style.color = 'black';
                span.style.background = 'white';
            }
        }
    });
});
