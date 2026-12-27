# Tufail Ahmed | Portfolio

A static portfolio at [tufailahmed.online](https://tufailahmed.online/). The site uses HTML, Tailwind CSS, custom CSS and vanilla JavaScript.

Open `index.html` directly, or serve this directory with a static file server. For example, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000`. No install or build step is required. Clipboard access works on localhost or HTTPS. If access is unavailable, the email address is selected for manual copying.

## Editing

- `index.html` contains the page content, theme initialization, SVG symbols and project cards. Each project’s hidden detail paragraph appears in its dialog.
- `styles.css` contains both palettes, layouts, component styles and motion preferences.
- `script.js` handles the menus, section indicator, theme preferences, filters, project dialogs, copy action and scroll reveals.
- `assets/` contains local Inter, Lucide and Devicon license files, technology icons, optimized photos and project previews. The web previews are screenshots of the linked demos. The walking stick diagram comes from its linked GitHub repository.
- The original `profile.jpeg` and `image.png` favicon remain at the root.

Tailwind utilities used by the page are precompiled in `assets/tailwind.css`. If adding new utility classes, regenerate that file from the repository root with Tailwind CSS 3.4.19.

```sh
printf '@tailwind utilities;\n' | npx tailwindcss@3.4.19 -i - --content ./index.html -o assets/tailwind.css --minify
```
