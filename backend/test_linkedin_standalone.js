const scrapeLinkedIn = require('./scrapers/linkedin.scraper');

const mockHtml = `
<!DOCTYPE html>
<html>
<body>
    <h1>Jane Smith</h1>
    <div class="text-body-medium">Senior Data Scientist at AI Corp</div>
    <span class="text-body-small inline t-black--light break-words">New York, NY</span>
    
    <section id="about">
        <div class="inline-show-more-text">
            Experienced data scientist specializing in machine learning and NLP.
            Passionate about building scalable AI solutions.
        </div>
    </section>

    <ul>
        <li class="text-body-small">5,678 followers</li>
        <li class="text-body-small">500+ connections</li>
    </ul>
</body>
</html>
`;

console.log("Running LinkedIn Scraper in isolation...");
try {
    const data = scrapeLinkedIn(mockHtml);
    console.log("Scraped Data:");
    console.log(JSON.stringify(data, null, 2));
} catch (error) {
    console.error("Error scraping:", error);
}
