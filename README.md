# Masum Alam · personal website

A static site with no build step: plain HTML, CSS and a small JavaScript file.

```
index.html               all page content
assets/style.css         colors, fonts, layout (change --accent at the top to re-theme)
assets/main.js           menu, scroll effects, hero flow animation
assets/Masum_Alam_CV.pdf the CV behind every "Download CV" button
```

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Common edits

Edit `index.html` in a code editor such as VS Code. To use TextEdit, first turn on
TextEdit → Settings → Open and Save → "Display HTML files as HTML code instead of
formatted text". Otherwise TextEdit opens the page as a formatted document and,
when saved, rewrites the file without its styling, script and layout.

After changing `style.css` or `main.js`, raise the `?v=` number on its link
near the top or bottom of `index.html` so browsers load the new version.

- **New CV:** replace `assets/Masum_Alam_CV.pdf`, keeping the same file name.
- **Add a photo:** put `photo.jpg` in `assets/`, then in `index.html` change
  `<div class="avatar" aria-hidden="true">MA</div>` to
  `<div class="avatar"><img src="assets/photo.jpg" alt="Masum Alam"></div>`.
- **New publication:** copy one `<li>` inside `<ol class="pubs">` and edit it.
- **New project:** copy one `<article class="project">` inside `.project-grid`.

## Publish free on GitHub Pages

1. Create a public repository named `<your-github-username>.github.io`.
2. Upload the contents of this folder (index.html at the top level).
3. In the repository, go to Settings → Pages and set the source to the `main` branch, root folder.
4. The site goes live at `https://<your-github-username>.github.io` within a minute or two.

Netlify Drop (app.netlify.com/drop) also works: drag this folder onto the page.
