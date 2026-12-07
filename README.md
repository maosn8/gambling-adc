# Gambling ADC — EECS 373 Project Showcase Website

Static showcase site for **Gambling ADC (Automatic Deck Controller)** by **Team The Punters** (Jun Hong, David Shi, Mason Staszel, Soren Walther) — University of Michigan EECS 373 (Fall 2026).

## 1. Repository Structure

```text
gambling-adc-website/
├── index.html          # Main project showcase, interactive FSM demo, pinout & power estimator
├── styles.css          # Dark casino-engineering theme & responsive layout
├── script.js           # Interactive Expo demo stepper, pinout filter, power-gating calculator
├── CNAME               # Custom domain override for GitHub Pages
├── README.md           # Deployment & DNS setup instructions
└── assets/
    └── media/          # Place your photos and videos here
```

## 2. Adding Your Photos & Videos from Google Drive

Copy the media files from your `03 - Gambling ADC` Google Drive folders into `assets/media/`:

- `turn_and_deal.MOV` (or convert to `.mp4` for universal Chrome/Firefox playback)
- `IMG_8387.MOV` (or `.mp4`)
- `fsm_menu.MOV` (or `.mp4`)
- `speaker_demo.MOV` (or `.mp4`)
- `Motor_Ramping.MOV` (or `.mp4`)
- `screen-menu-and-distance-sensor.MOV` (or `.mp4`)
- `IMG_8388.HEIC` (recommended: export/convert to `IMG_8388.jpg` so all desktop browsers render it natively)
- `stepper-driver-diagram.jpg` (renamed from `stepper driver diagram.jpg` without spaces)

> **Tip:** Browsers like Chrome and Firefox support `.mp4` (H.264) and `.jpg`/`.png` natively, whereas `.MOV` and `.HEIC` only render natively in Safari. Converting `.MOV` -> `.mp4` and `.HEIC` -> `.jpg` ensures smooth playback on every device.

## 3. Hosting on GitHub Pages + Custom Domain DNS Override

1. Create a new GitHub repository (e.g., `gambling-adc`) and push all files in this folder to the `main` branch.
2. Open `CNAME` and replace `gambling-adc.yourdomain.com` with your actual domain or subdomain.
3. In your DNS provider (Cloudflare, Namecheap, GoDaddy, Route 53, etc.):
   - **For a subdomain** (e.g., `adc.yourdomain.com`): Add a `CNAME` record pointing `adc` -> `<your-github-username>.github.io`.
   - **For an apex/root domain** (e.g., `yourdomain.com`): Add four `A` records pointing `@` to GitHub Pages' IP addresses:
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
4. In GitHub: go to **Settings -> Pages**, select **Deploy from a branch** (`main` / `/ (root)`), verify your custom domain appears, and enable **Enforce HTTPS**.
