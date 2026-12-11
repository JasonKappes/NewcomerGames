# newcomergames.com

Static site for Newcomer Inc., served by GitHub Pages (see `CNAME`).

| Path | Page |
| --- | --- |
| `/` | Homepage: Diglot's Hand, Wisp, Newcomer, then Other projects (Ebbing) |
| `/ebbing/` | Ebbing page: a voice-first memory app (not a game), with its learning science |
| `/diglots-hand/support/` | Diglot's Hand support (App Store Support URL), English + Spanish |
| `/diglots-hand/privacy/` | Diglot's Hand privacy policy (App Store Privacy Policy URL), English + Spanish |
| `/newcomer/` | Newcomer game page |
| `/NewcomerSupport.html`, `/NewcomerPrivacyPolicy.html` | Newcomer support and privacy (linked from its store listings; keep these URLs) |
| `/wisp/` | Redirects to https://trywisp.gg |
| `/team/`, `/partnerships/` | About and partnerships |

Every page uses `css/site.css` (plain CSS, no build step) and `js/site.js` + `js/fx.js`
(the red dithered fog, scanlines and image dithering). `js/guys.js` adds the little sprite
guys on the homepage and the Newcomer page. `js/lang.js` runs the EN/ES switch (`#en` / `#es`
in the URL; no cookies). The font is Pixelify Sans from Google Fonts; the Diglot's Hand pages
load no other third-party scripts.

`mockups/` holds the homepage design mockups. It is not linked from the site.
