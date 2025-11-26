# 🚀 Deploy Sprinkle to GitHub Pages

## Quick Start (5 minutes)

### Step 1: Create a GitHub Repository

1. Go to https://github.com/new
2. Repository name: `sprinkle` (or whatever you prefer)
3. Choose: Public
4. **Don't** check "Add a README" (we already have one)
5. Click "Create repository"

### Step 2: Push Your Code

Open Terminal in your Sprinkle folder and run these commands:

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Sprinkle savings tracker"

# Set main branch
git branch -M main

# Add your GitHub repo (replace YOUR_USERNAME with your actual username)
git remote add origin https://github.com/YOUR_USERNAME/sprinkle.git

# Push to GitHub
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** (top menu)
3. Click **Pages** (left sidebar)
4. Under "Source":
   - Select: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/ (root)**
5. Click **Save**

### Step 4: Wait & Access

- GitHub will build your site (takes 1-2 minutes)
- Your app will be live at: `https://YOUR_USERNAME.github.io/sprinkle/`
- You'll see the URL at the top of the Pages settings

## Updating Your Live Site

Whenever you make changes:

```bash
git add .
git commit -m "Description of changes"
git push
```

GitHub Pages will automatically update in 1-2 minutes!

## Troubleshooting

**Site not loading?**
- Wait 2-3 minutes after first deployment
- Check the Pages settings shows "Your site is live at..."
- Make sure index.html is in the root folder (not in a subfolder)

**Changes not showing?**
- Clear browser cache (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
- Wait 1-2 minutes for GitHub to rebuild

**404 error?**
- Ensure repository is public
- Check that GitHub Pages is enabled in settings
- Verify the URL includes your username correctly

## Custom Domain (Optional)

Want to use your own domain like `sprinkle.app`?

1. Buy a domain from Namecheap, Google Domains, etc.
2. In GitHub Pages settings, add your custom domain
3. Update DNS settings at your domain provider (GitHub will show you how)

## Need Help?

- GitHub Pages docs: https://pages.github.com/
- File an issue on your repo
- Ask in the feedback form!
