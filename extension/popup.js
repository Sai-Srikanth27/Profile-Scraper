document.addEventListener('DOMContentLoaded', () => {
    const scrapeBtn = document.getElementById('scrape-btn');
    const statusDiv = document.getElementById('status');
    const resultPre = document.getElementById('result');
    const urlDisplay = document.getElementById('url-display');

    // Get current tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const currentTab = tabs[0];
        const url = currentTab.url;
        urlDisplay.textContent = url;

        if (isValidUrl(url)) {
            scrapeBtn.disabled = false;
        } else {
            statusDiv.textContent = 'Unsupported URL. Go to LinkedIn or Instagram profile.';
        }

        scrapeBtn.addEventListener('click', async () => {
            statusDiv.textContent = 'Capturing HTML...';
            statusDiv.className = 'status';
            resultPre.style.display = 'none';
            scrapeBtn.disabled = true;

            try {
                // Execute script to get HTML
                const injectionResults = await chrome.scripting.executeScript({
                    target: { tabId: currentTab.id },
                    func: () => document.documentElement.outerHTML
                });

                const htmlContent = injectionResults[0].result;

                statusDiv.textContent = 'Sending to backend...';

                // Send to backend
                const response = await fetch('http://localhost:3000/scrape-profile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: url, html: htmlContent })
                });

                if (!response.ok) {
                    throw new Error(`Server error: ${response.statusTemplate}`);
                }

                const data = await response.json();

                statusDiv.textContent = 'Success!';
                statusDiv.classList.add('success');
                resultPre.textContent = JSON.stringify(data, null, 2);
                resultPre.style.display = 'block';

            } catch (err) {
                statusDiv.textContent = 'Error: ' + err.message;
                statusDiv.classList.add('error');
            } finally {
                scrapeBtn.disabled = false;
            }
        });
    });
});

function isValidUrl(url) {
    return url.includes('linkedin.com/in/') || url.includes('instagram.com/');
}
