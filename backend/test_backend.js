const http = require('http');
// Node version check? I'll assume standard node environment. using http is safer.


function postData(data) {
    const postData = JSON.stringify(data);

    const options = {
        hostname: 'localhost',
        port: 3000,
        path: '/scrape-profile',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(postData)
        }
    };

    const req = http.request(options, (res) => {
        let responseData = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
            responseData += chunk;
        });
        res.on('end', () => {
            console.log(`STATUS: ${res.statusCode}`);
            console.log('RESPONSE:', responseData);
        });
    });

    req.on('error', (e) => {
        console.error(`problem with request: ${e.message}`);
    });

    req.write(postData);
    req.end();
}

console.log("Testing LinkedIn...");
postData({
    url: "https://www.linkedin.com/in/johndoe",
    html: `<html><body>
        <h1>John Doe</h1>
        <div class="text-body-medium">Software Engineer at Google</div>
        <span class="text-body-small inline t-black--light break-words">San Francisco, CA</span>
        <section id="about">
             <div class="inline-show-more-text">Passionate developer...</div>
        </section>
        <ul>
            <li class="text-body-small">1,234 followers</li>
            <li class="text-body-small">500+ connections</li>
        </ul>
    </body></html>`
});

setTimeout(() => {
    console.log("\nTesting Instagram...");
    postData({
        url: "https://www.instagram.com/johndoe",
        html: `<html>
        <head>
            <title>John Doe (@johndoe) • Instagram photos and videos</title>
            <meta name="description" content="10K Followers, 500 Following, 100 Posts - See Instagram photos and videos from John Doe (@johndoe)" />
        </head>
        <body>
            <header>
                <h1>johndoe</h1>
                <div>Some bio text here</div>
            </header>
        </body></html>`
    });
}, 2000);
