# Xbox Game Pass Ultimate Calculator

A small React app for comparing prepaid subscription cards and estimating the effective monthly cost after conversion to Xbox Game Pass Ultimate.

## Local development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## GitHub Pages deployment

This project includes a GitHub Actions workflow at:

```text
.github/workflows/deploy.yml
```

After pushing to GitHub:

1. Go to your repository on GitHub.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to the `main` branch.
5. GitHub will automatically build and publish the site.

Default site URL:

```text
https://YOUR_USERNAME.github.io/xbox-game-pass-calculator/
```

## Important Vite setting

`vite.config.ts` currently uses:

```ts
base: '/xbox-game-pass-calculator/'
```

If your GitHub repository name is different, change this to:

```ts
base: '/your-repo-name/'
```

If you later use a custom domain, change it to:

```ts
base: '/'
```

## Notes

This calculator is designed for accounts without an active Xbox Game Pass subscription. Existing active subscriptions may use different conversion rules.
