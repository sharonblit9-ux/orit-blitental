# אורית מוקה בליטנטל · אתר

אתר סטטי (HTML, CSS, JavaScript) ללא תהליך build. מתארח ב־GitHub Pages.

## עדכונים נפוצים

- **הוספת המלצה:** ב־`index.html`, במקטע `#testimonials`, משכפלים בלוק `<figure class="quote">` ומעדכנים את הטקסט. הפריסה מתאימה את עצמה (אחת במרכז, 2–3 זו לצד זו, 4 ומעלה בגלילה אופקית).
- **פרטי קשר:** טלפון, וואטסאפ ואימייל מופיעים ב־`index.html` (מקטע `#contact` וכפתור הוואטסאפ הצף) וב־`assets/js/main.js` (`WHATSAPP_NUMBER`).
- **יעד הטופס:** בראש `assets/js/main.js`. אם `WEB3FORMS_KEY` מכיל מפתח גישה, הפניות נשלחות דרך Web3Forms; אחרת דרך FormSubmit לכתובת שב־`FORMSUBMIT_ENDPOINT`.
- **תמונות:** `assets/img/`. מומלץ WebP ברוחב של עד 1800 פיקסלים.

כל שינוי שנדחף לענף `main` עולה לאתר תוך כדקה.
