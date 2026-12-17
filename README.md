# Aegis

Personal portfolio page clone of [phin.jp](https://phin.jp), customized as Aegis.

![Preview](preview.png)

## Credits

- Original website, design and code: Phin Walton ([phin.jp](https://phin.jp))
- Clone and customization: Aegis ([github.com/itsfizys](https://github.com/itsfizys))

## Editing content

All main site info lives in `config.js`:

- Name, page title, description, and meta tags
- Footer links: GitHub, Discord, SSH key
- Work section: label, name, link, icon, text, and project card
- Building section: label, name, link, icon, text, and project card

Text fields have `en` and `ja` values for the language switch.

`apply-config.js` loads `config.js` and applies it to the page on load. It also re-applies after the language switch. After you edit `config.js`, reload the page to see the change.

`index.html` and `assets/app-BnXlCKYr.js` still hold the default content. The intro line and photo reel are not controlled by `config.js`.

## Files

- `index.html` - page markup
- `config.js` - site content you can edit
- `apply-config.js` - applies `config.js` to the page
- `assets/` - styles, scripts, photos and icons
- `fonts/`, `grain.svg`, favicons - static assets
- `server.js` - small local static server
- `vercel.json` - Vercel static deploy config

## Run locally

```bash
node server.js
```

Open `http://localhost:3000`.
