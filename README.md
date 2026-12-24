# qais-qasem.github.io

My portfolio, in Arabic and English: https://qais-qasem.github.io

![Share card](assets/img/og.jpg)

## بالعربي

هذا كود موقعي الشخصي. الفكرة كلها من شعار Qiyas.ai: مسطرة وورق أصفر ونقطتان حمراوان.
المسطرة تقيس معدّلي في أول الصفحة، وتقيس أين وصلت وأنت تنزل، وتقارن الفيديو قبل المونتاج وبعده، وتمسح الشاشة عندما تبدّل اللغة.

لما تبدّل من العربي للإنجليزي ينقلب التصميم كله، مش النص بس.

## Security

- A Content Security Policy lets the page load files from this site only.
- No cookies, no analytics, no forms that send data. The contact form only writes a WhatsApp link.
- No keys or secrets are used anywhere in the code.

## How it was made

That section of the site opens with a code that I give to people I choose. Its text is stored here only in encrypted form (AES-256-GCM, in `src/lock.json`), and the codes are not in this repository. To ask for one, use the WhatsApp button at the bottom of the site.

## Run it

```
node build.mjs
python -m http.server 8000
```

Then open http://localhost:8000. Copy is in `src/content.mjs`, the template in `src/page.mjs`, styles in `src/site.css`, behaviour in `src/site.js`.

## Licence

© 2026 Qais Qasem. All rights reserved. You can read the code to learn from it. Copying the design, the code or the content into another site needs my written permission. The full terms, in Arabic and English, are in [LICENSE.txt](LICENSE.txt).

Rubik and Playpen Sans Arabic are under the SIL Open Font License (`assets/fonts`). GSAP is free under its [standard licence](https://gsap.com/standard-license/). Brand icons come from [Simple Icons](https://simpleicons.org) (CC0).
