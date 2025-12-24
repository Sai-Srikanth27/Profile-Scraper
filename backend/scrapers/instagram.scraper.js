const cheerio = require('cheerio');

function scrapeInstagram(html) {
    const $ = cheerio.load(html);
    const data = {};

    // Instagram is a React app, often classes are obfuscated (e.g. x1lliihq)
    // However, meta tags are usually reliable for basic info.

    // Username (often in title or usage of the handle)
    // <title>Name (@username) ...</title>
    const title = $('title').text();
    const userMatch = title.match(/\(@([^)]+)\)/);
    data.username = userMatch ? userMatch[1] : null;

    // Display Name (often the first part of title before parenthesis)
    // "Name (@username) • Instagram photos and videos"
    const nameMatch = title.split('(@')[0];
    data.displayName = nameMatch ? nameMatch.trim() : null;

    // Bio
    // Usually in meta name="description"
    // content="10K Followers, 500 Following, 100 Posts - See Instagram photos and videos from Name (@username)"
    const metaDesc = $('meta[name="description"]').attr('content');

    if (metaDesc) {
        // Extract stats from description
        // Format: "123 Followers, 456 Following, 789 Posts - ..."
        const parts = metaDesc.split(' - ')[0].split(', ');
        parts.forEach(part => {
            if (part.includes('Followers')) data.followerCount = normalizeCount(part);
            if (part.includes('Following')) data.followingCount = normalizeCount(part);
            if (part.includes('Posts')) data.postCount = normalizeCount(part);
        });

        // Bio text is sadly not usually in meta description. 
        // It resides in the page body. 
        // Attempt to find it via specific known structures or searching for the "verified" badge area siblings.
        // H1 usually contains the username. The bio is often in a simplified div nearby.
        // We will try a heuristic: Looking for the element that contains the Display Name but isn't the title, 
        // then looking for the text block below it.
        // Or check standard meta tags:
        // property="og:description" might be same as name="description"
    }

    // Bio extraction from DOM (fragile due to obfuscated classes)
    // Strategy: Find the header section. Look for the user description div.
    // It usually has a specific hierarchy. 
    // We can try searching for a div that contains common keywords or just grabbing the 'header' section text.
    // Better heuristic: The bio is usually the only substantial text that *isn't* the stats.

    // Attempt to grab generic bio if possible:
    // This is hard without rendered JS if we only have initial HTML, but the extension captures document.documentElement.outerHTML
    // so we HAVE the rendered DOM state captured by the extension user!
    // So we can look for specific text.

    // Try to find the h1 (username) and look nearby.
    const h1 = $('h1');
    if (h1.length) {
        const headerSection = h1.closest('header');
        if (headerSection.length) {
            // Bio is usually a div inside the header that is not the h1 and not the stats.
            // We can grab all text in header and filter out username and stats.
            // This is crude but might work.
            // A more precise selector for bio: often contains links/br tags.
            // or look for the class of the bio container if known (changes often).

            // Let's rely on the extraction of "Bio" from where it usually sits:
            // It's usually a div child of the section containing the H1.
            // Let's try to get the text of the section that is *after* the stats row?
            // Actually, simply:
            data.bio = headerSection.text().replace(data.username, '').replace(data.displayName, '').replace(/Followers|Following|Posts/g, '').trim();
            // Clean up extra whitespace
            data.bio = data.bio.replace(/\s\s+/g, ' ').trim();
        }
    }

    return data;
}

function normalizeCount(str) {
    // "123 Followers" -> 123
    // "1.2M Followers" -> 1200000 (simplified)
    const numPart = str.split(' ')[0];
    return numPart; // keeping as string to preserve usage of M/K suffix if present, or parse if needed.
}

module.exports = scrapeInstagram;
