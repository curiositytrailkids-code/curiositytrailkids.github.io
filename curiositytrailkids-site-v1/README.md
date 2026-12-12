# Curiosity Trail Kids: setup

## Folder
index.html, worker.js, .nojekyll, images/, pdfs/
pdfs/ already holds the sample book (sounds-and-words-ages-4-6.pdf).
Add your two large PDFs to pdfs/ with exactly these names:
  leadership-for-kids.pdf   (from Leadership.pdf)
  encyclopedia-of-whys.pdf  (from Encyclopedia.pdf)

## Publish (free)
1. Create a public GitHub repo named `curiositytrailkids.github.io`.
2. Upload everything. The big PDFs are over GitHub's 25 MB web-upload limit, so use GitHub Desktop or git.
3. Settings > Pages > Deploy from branch > main / root > Save.
4. Visit https://curiositytrailkids.github.io after a minute or two.

## Add a new book
Open index.html, find `const BOOKS=[`, copy one entry and change:
t (title), d (description), age ("4-6", "6-8" or "8-10"), skill (one of the seven skill names),
img (cover image in images/), pdf (path in pdfs/), size.
Use lowercase file names with no spaces.

## Optional: "Ask Finn" Claude box
1. Get an API key at console.anthropic.com (billed separately from a chat subscription; set a low spend limit).
2. Cloudflare > Workers & Pages > Create Worker > paste worker.js > Deploy.
3. Worker > Settings > Variables and Secrets > add secret ANTHROPIC_API_KEY.
4. Paste the worker URL into `FINN_API` in index.html. Never put the key in index.html.
