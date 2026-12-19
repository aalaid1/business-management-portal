# Business Management Portal

**CSCI-240 — Web Technologies and Systems I** · Rockford University

Manage an office shop with a live stock valuation, low-stock count and customer directory. Prices are stored as integer cents.

The browser loads semantic markup from `index.html`, responsive rules from `style.css` and local rendering logic from `app.js`.

This project is an original, AI-assisted portfolio application inspired by concepts studied in a Rockford University course. It was developed independently as a portfolio project and is not presented as a previously submitted academic assignment.

## Run from the repository root

Serve the directory locally with `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. No build step is required.

Enter Oak tray with 10 units at 18.50 to update its stock by name. Add a wholesale account and reload. Names match without regard to case.

The optional browser test requires Python 3, Playwright for Python (`python -m pip install playwright`) and Chromium at /usr/bin/chromium on Linux.

## Verification

```sh
python test_ui.py
```

## Privacy and limitations

Use fictional records only. Local storage is unencrypted and shared by this browser origin. No authentication or backend exists. Retail value excludes actual sales. A future revision could track stock movements.

Private portfolio. No license is granted.
