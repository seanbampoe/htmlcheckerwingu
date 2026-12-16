# HTML Sandbox & Code Checker

A lightweight, static HTML practice page with:
1. Live HTML preview at the top (`sandbox="allow-scripts"` iframe).
2. Editable HTML code box and **Check My Code** button below.
3. A quick how-to guide for students.

## Host on GitHub Pages

1. Create a new public repository on GitHub (for example, `html-sandbox-checker`).
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. In GitHub, go to **Settings > Pages**.
4. Under **Build and deployment > Source**, select **Deploy from a branch**, choose `main` and `/ (root)`, and save.
5. Wait a minute or two for your site URL to go live:
   `https://<your-username>.github.io/html-sandbox-checker/`

## Embed in Wingu

In Wingu's HTML source editor (`</>`), paste:

```html
<iframe
  src="https://<your-username>.github.io/html-sandbox-checker/"
  width="100%"
  height="860"
  style="border: 1px solid #cbd5e1; border-radius: 8px;"
  loading="lazy">
</iframe>