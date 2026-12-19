# Business Management Portal

Manage fictional stock and customer accounts with searchable tables, a valuation chart and local backups.

Manage an office shop with a live stock valuation, low-stock count and customer directory. Prices are stored as integer cents.

[![business-management-portal desktop view](docs/desktop.png)](docs/desktop.png)

[Mobile view](docs/mobile.png)

## Getting started

Serve the directory locally with `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000. No build step is required.

Enter Oak tray with 10 units at 18.50 to update its stock by name. Add a wholesale account and reload. Names match without regard to case.

## Walkthrough

Use Low stock to isolate quantities of five or fewer. Search matches names across the two directories. Bars show each product’s share of the entire inventory value. Export a JSON backup before restoring a different set of records. Restore replaces the local collection after confirmation.

Each list holds up to 2,000 entries. Restore accepts matching JSON backups of up to 1 MB. Keep a separate copy before replacing records.

## Verification

Use Python 3.10+, Node.js and Chromium on Linux. Run `python -m pip install -r requirements-dev.txt` in a virtual environment. Set `CHROMIUM` if the executable is outside /usr/bin/chromium. `python capture.py` checks basic labels, focus, images and responsive width and refreshes the two screenshots.

```sh
node --check app.js && python test_ui.py
```

## Limits and privacy

Use fictional records only. Local storage is unencrypted and shared by this browser origin. No authentication or backend exists. Retail value excludes actual sales. A future revision could track stock movements.

Private portfolio. No license is granted.

## Academic context

**CSCI-240 — Web Technologies and Systems I** · Rockford University

An independent portfolio implementation inspired by coursework, developed with AI assistance. It was never submitted as a course assignment.
