# Graduation gift RSVP site

A small static site (no build step) that collects gift details from friends into a Google Sheet.

```
index.html    welcome, choose category, 3 forms, thank-you page
privacy.html  privacy and portfolio consent page
style.css     all styling
script.js     page switching, validation, sending to the Sheet
config.js     the only file you need to edit (dates, name, Sheet URL)
apps-script.gs  code that goes inside your Google Sheet
```

## 1. Connect the Google Sheet

1. Open your Sheet. Click **Extensions > Apps Script**.
2. Delete the sample code, paste in everything from `apps-script.gs`, and save.
3. Choose `setupSheet` in the function dropdown and press **Run**. Approve the permissions
   (Google will warn it's unverified; that's normal for your own script). This creates the
   "Responses" tab with headers.
4. Click **Deploy > New deployment > Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the **Web app URL** and paste it into `scriptUrl` in `config.js`.

If you edit the script later, use **Deploy > Manage deployments > Edit > New version**, or the URL won't pick up the changes.

## 2. Fill in config.js

Your name, the two convocation dates, the time windows, the address deadline, and how friends can contact you.

## 3. Test before sharing

Open `index.html` in a browser. While `scriptUrl` still says `PASTE_URL_HERE`, the form runs in preview mode (nothing is saved). Once the URL is in, submit a test entry and check that a row appears in the Sheet, then delete the test row.

## 4. Put it online (free)

- **Netlify:** go to app.netlify.com/drop and drag in the whole folder.
- **GitHub Pages:** upload the files to a repo, then Settings > Pages > deploy from the main branch.

## Notes

- The Sheet stays private to you. Only the script URL is public, and it can only add rows.
- There is no access code, so anyone who finds the link could submit the form. Since you're only sharing it privately with about 30 friends, that's low risk. Glance at the Sheet for names you don't recognise.
- Delete addresses from the Sheet after posting, as your privacy page promises.
- In your portfolio, use screenshots with fake data, never real addresses.
