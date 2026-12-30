# AI Technology Gopalpur: link page

Live page: https://minjarul1.github.io/qr-tracker/

Two buttons, Facebook and WhatsApp, with live click counts.

## How clicks are counted
- `index.html` is the page. The buttons are normal links, so they open even if counting is down.
- `tracker.js` sends each click to the tracker server. If the server can't be reached, the click stays in the visitor's browser and is sent on their next visit, for up to 7 days.
- Each phone or browser counts once per button, even if it presses many times.
- Each browser gets a random ID to count people. No name or IP address is stored.

The older setup with CountAPI and n8n stopped working and is no longer used. The n8n files are kept only for reference.
