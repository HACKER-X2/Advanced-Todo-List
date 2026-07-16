# Advanced To-Do List

This is a small client-side To-Do List web project.

## Project structure

```
Todo/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── Task.js
│   ├── taskmanager.js
│   └── app.js
└── photo-1504384764586-bb4cdc1707b0.avif
```

## Quick test (Windows PowerShell)

Serve the folder and open the page in a browser:

```powershell
cd 'C:\Users\Hp\Downloads\Todo'
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## What I fixed
- Ensured `index.html` references the correct files in `css/` and `js/`.
- Added a site-wide background image (positioned left/west).
- Applied header color `#0f1724` and accent `#01a9cd` across buttons and hover states.
- Ensured `Task.js`, `taskmanager.js`, and `app.js` exist under `js/`.
- Removed/neutralized misplaced duplicate `task.js` under `css/js/`.
- Updated footer to a clean copyright message for submission.

## Submission checklist
- [ ] Run the local server and verify UI works (add/delete/toggle tasks).
- [ ] Open DevTools (F12) and verify there are no 404s or JS errors.
- [ ] Zip the `Todo/` folder (right-click → Send to → Compressed (zipped) folder) and submit the `.zip`.

If you want, I can:
- Run the local server from here and show console errors.
- Create a small `package.json` and `start` script (Node) to simplify serving.
- Remove the empty `css/js/` folder entirely.
