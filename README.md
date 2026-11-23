# Portfolio

A hand-built portfolio site: plain HTML, CSS and JavaScript, no build step. It's hosted on GitHub Pages.

## Files

- `index.html`: all page content. Search for `[` and `Your Name` to find every placeholder.
- `style.css`: styles. The five colors at the top re-theme the whole site.
- `script.js`: mobile menu and the topographic map in the hero. Change `SEED` to get a different map.
- `assets/`: put `resume.pdf` and your project screenshots here.

## Publish on GitHub Pages

1. Create a new **public** repo named exactly `your-username.github.io`.
2. Upload these files to the root of the repo, using **Add file → Upload files** or git:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/your-username/your-username.github.io.git
   git push -u origin main
   ```
3. In the repo, go to **Settings → Pages**. Under "Build and deployment," choose **Deploy from a branch**, then select `main` and `/ (root)`.
4. After a minute or two, the site is live at `https://your-username.github.io`.

## Use a custom domain (optional)

1. Claim the free domain from the GitHub Student Developer Pack (Namecheap or Name.com).
2. Go to **Settings → Pages → Custom domain**, enter your domain, and save.
3. At your registrar, add DNS records:
   - For `yourname.me`, add four `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`.
   - For `www`, add a `CNAME` record pointing to `your-username.github.io`.
4. Once DNS finishes updating, tick **Enforce HTTPS**.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
