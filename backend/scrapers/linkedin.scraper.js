const cheerio = require('cheerio');

function scrapeLinkedIn(html) {
    const $ = cheerio.load(html);
    const data = {};

    // Name
    // Usually in a generic h1 on the profile card
    data.name = $('h1').first().text().trim() || 
                $('.text-heading-xlarge').first().text().trim() || 
                null;

    // Headline
    // Usually just below the name
    data.headline = $('div.text-body-medium').first().text().trim() || null;

    // Location
    // Often found near the headline
    data.location = $('span.text-body-small.inline.t-black--light.break-words').first().text().trim() || 
                    $('.mt2 > span.text-body-small').first().text().trim() || 
                    null;

    // About Section
    // Look for the section with id='about' usually, inside the main structure
    // The content is often inside a span with 'aria-hidden="true"' if there's a "more" button, or just the div text
    const aboutSection = $('#about, .pv-about-section');
    if (aboutSection.length) {
        // Navigate to the next siblings or find the description text container
        // This is a bit tricky as structure varies. 
        // Often it's in a div > span structure in the next sibling div or inside the section.
        // We look for the "inline-show-more-text" container.
        data.about = aboutSection.parent().find('.inline-show-more-text').first().text().trim();
    } else {
        // Fallback: look for "About" header and take following text
        // (Simplified logic)
        data.about = null;
    }

    // Follower Count
    // Often in the analytics section or top card
    // "1,234 followers"
    // We search for text containing "followers"
    // This is a heuristic approach
    const followersText = $('li.text-body-small').filter((i, el) => $(el).text().includes('followers')).first().text().trim();
    if (followersText) {
        data.followers = parseCount(followersText);
    }

    // Connection Count
    // "500+ connections"
    const connectionsText = $('li.text-body-small').filter((i, el) => $(el).text().includes('connections')).first().text().trim();
    if (connectionsText) {
        data.connections = parseCount(connectionsText);
    }
    
    return data;
}

function parseCount(str) {
    // Extracts numbers from strings like "1,234 followers" or "500+ connections"
    if (!str) return null;
    return str.replace(/[^0-9]/g, ''); // Simple digit extraction
}

module.exports = scrapeLinkedIn;
