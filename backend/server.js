const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const scrapeLinkedIn = require('./scrapers/linkedin.scraper');
const scrapeInstagram = require('./scrapers/instagram.scraper');

const app = express();
const PORT = 3000;

// Increase limit for large HTML payloads
app.use(bodyParser.json({ limit: '50mb' }));
app.use(cors());

// GET / (Health check)
app.get('/', (req, res) => {
    res.send('Profile Scraper Backend is Running. Use POST /scrape-profile to scrape data.');
});

// POST /scrape-profile
app.post('/scrape-profile', (req, res) => {
    try {
        const { url, html } = req.body;



        if (!url || !html) {
            return res.status(400).json({ error: 'Missing url or html' });
        }

        console.log(`Received scrape request for: ${url}`);

        let data = {};
        let platform = '';

        if (url.includes('linkedin.com/in/')) {
            platform = 'linkedin';
            data = scrapeLinkedIn(html);
        } else if (url.includes('instagram.com/')) {
            platform = 'instagram';
            data = scrapeInstagram(html);
        } else {
            return res.status(400).json({ error: 'Unsupported platform' });
        }

        return res.json({
            platform,
            data
        });

    } catch (error) {
        console.error('Scraping error:', error);
        return res.status(500).json({ error: 'Failed to scrape profile', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});
