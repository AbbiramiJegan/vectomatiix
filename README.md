# Vectomatriix Engineering website

Plain HTML, CSS and JavaScript. No build step: upload the whole folder to any web host.

## Files

| File | What it is |
|---|---|
| `index.html` | Home |
| `about.html` | About Vectomatriix + About Muniandy |
| `solutions.html` | Solutions overview |
| `solutions/automation.html` | Automation |
| `solutions/design.html` | Design |
| `solutions/plc-programming.html` | PLC Programming |
| `solutions/maintenance.html` | Maintenance |
| `contact.html` | Enquiry form + map |
| `styles.css` | All styling. Colours and fonts are set at the top. |
| `app.js` | Behaviour only: menu, animations, form. No page text. |
| `assets/logos/` | Client logos for the "Worked with" marquee |
| `assets/fonts/` | Self-hosted fonts (Archivo, IBM Plex Sans, IBM Plex Mono) |

## Editing

- **Text:** edit it directly in the page's `.html` file. Each section starts with a comment such as `<!-- ===== OUR STORY ===== -->`.
- **Placeholders:** search for `class="ph"`. Replace the whole `<span class="ph">[...]</span>` with your real text.
- **Navigation, footer, mobile menu:** these are repeated in all 8 HTML files. If you change one, change it in each file.
- **Client logos:** add the image to `assets/logos/` and copy a `logo-cell` block in `index.html`. Add it to **both** `marquee-set` blocks (the second is a hidden copy that makes the loop seamless).
- **Portrait of Muniandy:** in `about.html`, delete the `<div class="mono-m" aria-hidden="true">M</div>` line inside `<figure class="portrait">` and put `<img src="assets/muniandy.jpg" alt="Muniandy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` in its place.
- **Map:** in `contact.html`, change the `q=` value in the Google Maps `iframe` URL.
- **Enquiry form:** connect a backend in the `submitEnquiry()` function at the top of `app.js` (e.g. Formspree, EmailJS or your own API). Until then the form validates and shows the success message but sends nothing.

## Light / dark mode

- The sun/moon button in the navigation switches themes. A visitor's choice is remembered on their device.
- First visit follows the visitor's device setting. To always start in one theme, edit the small script in the `<head>` of each page: replace the line starting `if (t !== 'light'` with `if (t !== 'light' && t !== 'dark') t = 'light';` (or `'dark'`).
- Theme colours are in `styles.css` under **THEMES**: the dark block (`:root, .cta-band, .footer`) and the light block (`:root[data-theme="light"]`). `--bg` is the page background in each.
- The enquiry band and footer stay dark in both themes.

## Paths

Pages inside `solutions/` link with `../` (e.g. `../styles.css`). Keep the folder structure as it is.
