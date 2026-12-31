ASTROBEAT WEBSITE - CACHE-BUSTING UPDATE

This update only changes the 12 existing HTML pages. Their CSS and JavaScript
links now use a version based on the current content of each asset.
There are no changes to the design, media or underlying CSS/JavaScript files.

Extract and upload the 12 HTML files directly into your AstroBeat repository
root, replacing the existing pages. Keep all previously uploaded files.
The interactive Foundry/Titan update must already be uploaded.
Commit the change and wait for GitHub Pages to redeploy.

Returning visitors may still need to refresh once if their HTML is cached.
Once the new HTML is loaded, the browser sees new asset URLs and requests them.

Future updates: change the version query of any CSS or JavaScript file that
changes; ideally regenerate it using that file's content hash across all pages.
