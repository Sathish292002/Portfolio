# Sathish — Improved Portfolio

A static HTML, CSS and JavaScript website. No npm installation or build step required.

## Run in VS Code
1. Extract the ZIP and open the `portfolio-improved` folder in VS Code.
2. Copy your existing resume PDF into `assets/Sathish_Software_Developer_Resume.pdf` (the original PDF was not provided).
3. Open `index.html` in your browser or use the VS Code Live Server extension.
4. Check the profile image, project links and contact form with your internet connection.

## Deploy
Copy the files to the publishing folder of your existing GitHub Pages repository. Keep any existing assets, particularly your resume. The canonical URL and sitemap use https://sathish292002.github.io/Portfolio/. Update them if you change the published URL. For GitHub Pages project sites, crawler-level robots.txt must be served at the origin root; the included project robots.txt is a template for deployments where you control that root. Submit the sitemap directly in Google Search Console if needed.

## Changes
- Kept the purple/cyan dark visual identity, career timeline, projects and social links.
- Removed the blocking preloader, constantly running cursor trail and rotating external favicon.
- Added stable heading, metadata, Person JSON-LD, sitemap, accessible keyboard tabs, mobile menu, skip link and animation pause control.
- Improved form validation, submission timeout, status announcements and duplicate-submit protection.
- Replaced the reused salon image on the portfolio card with a CSS illustration.
- Added Express.js, Django, REST APIs and VS Code to the skills section based on the original career context.

## Before publishing
- Confirm the education dates: the supplied BCA dates (2019–2024) overlap the HSC dates (2020–2021). They were not changed.
- Confirm employment dates, skills and availability are current and accurate.
- The original Web3Forms access key is retained. Verify it belongs to your account and test an actual submission yourself. The key is a browser-facing form identifier; never put a private server API secret into HTML.
- External images, font assets, project websites and real Web3Forms submissions were not verified in the offline test.

## Checks performed
JavaScript syntax check (Node.js), duplicate IDs and anchor references, isolated Chromium checks of the HTML/CSS/JS at widths 320, 390, 768, 1024, 1100 and 1440 pixels, mobile menu open/close and Escape behavior, keyboard tabs, character count, simulated successful contact submission, and back-to-top behavior. External fonts/images were omitted from the isolated browser test; verify them on the deployed website.
