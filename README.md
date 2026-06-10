# 🛍️ DootDeals! - The Ultimate Woot! Deal Portal

DootDeals is a responsive, visually stunning web portal for browsing real-time Woot! deals. Powered by the official Woot Developer API, DootDeals provides a sleek dashboard interface with advanced filtering, sorting, and inline specifications.

![DootDeals Screen Mockup](data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400"><rect width="800" height="400" fill="%230b0f17"/><text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui, sans-serif" font-size="36" font-weight="bold" fill="%2325a044">🛍️ DootDeals!</text><text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" fill="%2394a3b8">The Ultimate Woot! Deal Portal &amp; Crap Collector</text></svg>)

## ✨ Features

- **📂 Live Categories**: Seamlessly browse clearance, computers, electronics, gourmet foods, shirts, sports, tools, and woot-offs.
- **⚡ Woot-Off Tracker**: Live stock progress bars and pulsing visual indicators when active Woot-Off deals are running.
- **🔍 Quick Local Search**: Instantly filter loaded deals by title, subtitle, or category tag.
- **📈 Smart Sorting**: Sort items by sale price (low to high, high to low) or biggest discount percentage.
- **💎 Premium Product Details**: Click on any deal to view full details in a slide-out modal, including specs, bulleted features, a thumbnail photo gallery, purchase limits, and direct Woot forum links.
- **🔐 Secure API Proxy**: Protects your Woot API key locally using a Vite development proxy, keeping it hidden from the browser. Includes a fallback client-side `localStorage` setup.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- A Woot Developer API key (available from the [Woot Developer Portal](https://developer.woot.com/))

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/kdangeti1/DootDeals.git
   cd DootDeals
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure your API key**:
   Create a `.env` file in the root directory and add your key:
   ```env
   VITE_WOOT_API_KEY=your_woot_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## 📦 Deployment to GitHub Pages

To deploy DootDeals directly to your GitHub Pages:

1. **Verify `vite.config.js`**:
   Ensure the `base` path matches your repository name (e.g. `/DootDeals/`):
   ```javascript
   base: mode === 'production' ? '/DootDeals/' : '/'
   ```

2. **Run the deploy script**:
   ```bash
   npm run deploy
   ```
   *Note: Any environment variables prefixing `VITE_` are baked into static builds. We recommend leaving `VITE_WOOT_API_KEY` empty when building for GitHub Pages to protect your key. The application will securely ask visitors for their own key via the settings button and save it in their local browser storage.*

---

## 🛠️ Built With

- **Vite** + **React** (JavaScript)
- **Vanilla CSS** (Custom theme configurations, glassmorphism, responsive grids, and animations)
