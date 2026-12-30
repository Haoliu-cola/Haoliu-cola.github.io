# Updating the homepage

Edit `papers.json` for publications and their news events, or `template.html` for the introduction and layout. From the repository root run `python3 _homepage/build.py` and commit the regenerated `index.html` with the source changes. The build needs only Python 3.9 or later.

The homepage uses the files in `assets/homepage/`. To preview it locally, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open http://127.0.0.1:8000/. The existing Jekyll workflow publishes the static homepage alongside the remaining pages and PDFs on pushes to master. The old homepage is retained here as `previous-about.md` so it no longer claims the root URL.

Puzzle Break changes automatically on the first of each month in Seattle. Run `node _homepage/monthly.cjs` with Node 18 or later to check the first 600 months at both difficulty levels. Preserve the generator and its seeds for existing editions so saved moves keep working.
