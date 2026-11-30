# Aviral Sharma - Static Assets & Policies

A centralized repository for privacy policies, terms of service, and static assets for all Aviral Sharma apps.

## 📂 Structure

```
aviralsharma-static/
├── README.md (this file)
├── index.html (homepage)
├── ping5bar/
│   ├── privacy-policy.html
│   └── terms-of-service.html (optional)
├── shared/
│   ├── styles.css (reusable styling)
│   └── images/
│       └── favicon.ico (optional)
└── [future-app-name]/
    ├── privacy-policy.html
    └── assets/
```

## 🌐 Live URLs

- **Homepage:** `https://yourusername.github.io/aviralsharma-static/`
- **Ping 5 Bar Privacy:** `https://yourusername.github.io/aviralsharma-static/ping5bar/privacy-policy.html`

## 🚀 For New Apps

When creating a new app:

1. Create a new folder: `D:\Eng\aviralsharma-static/[app-name]/`
2. Copy `privacy-policy.html` from `ping5bar/` to your new app folder
3. Update the app name and content
4. Commit and push:
   ```bash
   git add [app-name]/
   git commit -m "Add privacy policy for [app-name]"
   git push
   ```
5. Use this URL in Play Store: `https://yourusername.github.io/aviralsharma-static/[app-name]/privacy-policy.html`

## 📝 Updating Policies

To update any policy:

1. Edit the HTML file
2. Commit and push:
   ```bash
   git add [app-name]/privacy-policy.html
   git commit -m "Update privacy policy for [app-name]"
   git push
   ```
3. Changes go live immediately

## ✅ GitHub Pages Setup

1. Go to your repo → Settings → Pages
2. Choose **Deploy from a branch**
3. Select **main** branch, **/(root)** folder
4. Click **Save**
5. Wait 1-2 minutes for site to go live

## 📄 Files in This Repo

- `index.html` - Homepage listing all apps
- `shared/styles.css` - Reusable CSS for all policies
- `ping5bar/privacy-policy.html` - Ping 5 Bar privacy policy

## 🔄 Workflow

```bash
# Clone or pull latest
git pull origin main

# Edit a policy or add new app folder
# ...

# Commit changes
git add .
git commit -m "Describe your changes"

# Push to GitHub
git push origin main

# Changes live in 1-2 seconds!
```

---

**Last Updated:** November 29, 2026
