# Culinary Notebook — Serverless React Recipe Displayer

## 1. Project Overview
**Culinary Notebook** is a custom, responsive recipe collection web application. It uses a serverless architecture where a static React frontend dynamically fetches recipe data from a private GitHub repository (`my-recipe-data`) acting as a headless JSON Content Management System (CMS).

The interface features an editorial cookbook aesthetic (originally scaffolded with Vercel **v0** and customized extensively) with native bidirectional **Right-to-Left (RTL) Hebrew** and **Left-to-Right (LTR) English** rendering, interactive cooking tools, batch scaling, and URL-synced folder/tag discovery.

---

## 2. System Architecture & Tech Stack
* **Frontend Framework:** React 19 + Vite 8
* **Language:** TypeScript (`.tsx` / `.ts`) and JavaScript (`.jsx`)
* **Styling & UI:** Tailwind CSS v4 (`@tailwindcss/vite`), `@base-ui/react`, `class-variance-authority`, and `lucide-react` icons
* **Routing & URL State:** `react-router-dom` v7 (query-parameter state for recipes, folders, tags, and search)
* **Hosting (Frontend):** Vercel (CI/CD connected to the `recipe-displayer-app` GitHub repository)
* **Backend / Database:** Separate private GitHub repository (`zbarak/my-recipe-data`) storing structured `.json` recipe files and a pre-compiled `_index.json` catalog
* **Media Hosting:** Cloudinary (image URLs referenced inside each recipe JSON)
* **Recipe Ingestion Tooling:** Node.js scraper (`scraper/scrape.js`) powered by `@google/genai`, `@mozilla/readability`, and `jsdom`, plus a manual prompt template (`gemini_chat_prompt.md`)

---

## 3. Repository Ecosystem
This project spans two GitHub repositories:
1. **`recipe-displayer-app`** (`recipe-displayer` locally): The React/Vite frontend application and recipe scraping utilities.
2. **`my-recipe-data`**: The JSON recipe database, organized into ten top-level category folders alongside a root `_index.json` catalog:
   * `Cakes/`
   * `Pies, Tarts & Crumbles/`
   * `Cookies & Bites/`
   * `Sweet Pastries/`
   * `Breads & Rolls/`
   * `Savory Mains/`
   * `Soups/`
   * `Sides/`
   * `Basics, Doughs & Fillings/`
   * `Ice Cream/`

---

## 4. Environment Variables

### Frontend (`.env` in project root & Vercel Environment Variables)
* `VITE_GITHUB_TOKEN`: Fine-grained GitHub Personal Access Token (read-only `Contents` access to `my-recipe-data`)
* `VITE_GITHUB_REPO_OWNER`: `zbarak`
* `VITE_GITHUB_REPO_NAME`: `my-recipe-data`

> **Security Note:** Because `VITE_*` variables are statically embedded into the client JavaScript bundle by Vite at build time, `VITE_GITHUB_TOKEN` is visible in browser network requests and build assets. Keep the token strictly scoped to read-only access on `my-recipe-data`, or move GitHub fetching behind a serverless `/api` proxy to keep the token server-side.

### Recipe Scraper (`scraper/.env`)
* `GEMINI_API_KEY`: API key used locally by `node scraper/scrape.js <recipe_url>` to extract structured recipe JSON from web pages (never bundled into the frontend).

---

## 5. Application Architecture & Implemented Features

### Data Fetching (`src/App.jsx`)
1. **Catalog Load:** On startup, fetches `_index.json` from `my-recipe-data` via the GitHub Contents API (`Accept: application/vnd.github.v3.raw`) to populate the browse feed and sidebar without making per-recipe API requests.
2. **On-Demand Recipe Load:** Watches the `?recipe=<Category/file.json>` URL query parameter and fetches the full recipe JSON when a recipe is opened.

### Discovery & Navigation (`src/CulinaryNotebook.jsx`, `src/components/discover-*`)
* **Category Folder View:** Home screen displays visual category folder cards (`category-folder-card.tsx`) with recipe counts and up to 3 preview thumbnails.
* **Sidebar & Responsive Search:** Desktop sidebar (`discover-sidebar.tsx`) and mobile search bar (`discover-feed.tsx`) filter across English titles, Hebrew titles, categories, and tags in real time.
* **Quick Tag Filters:** Multi-select tag filter menu (`quick-filters.tsx`) with live contextual recipe counts (`Chocolate`, `Fruits`, `No Mixer`, `Vegan`, `Dairy-Free`, `Gluten-Free`, `Quick Recipes`).
* **Recently Viewed:** Tracks up to 6 recently opened recipes in `localStorage` (`culinary-notebook:recent-recipes`) with a one-click clear action.
* **Shareable URL State:** Active folder (`?category=`), all-recipes view (`?all=1`), search query (`?q=`), tag filters (`?tag=`), and open recipe (`?recipe=`) are synced with the URL.

### Kitchen & Recipe Experience (`src/components/recipe-*`, `src/lib/recipe-utils.ts`)
* **Automatic RTL / Hebrew Support:** Detects Hebrew recipes (`isRecipeHebrew`) and switches layout direction (`dir="rtl"`), labels, date formatting (`he-IL`), and singular/plural unit translations (`גרם`, `כוס`/`כוסות`, `כף`/`כפות`, etc.).
* **Dynamic Batch Scaler (`batch-scaler.tsx`):** `0.5×`, `1×`, and `2×` presets plus a custom multiplier input (`0.1×`–`50×`), with smart fraction rendering (`¼`, `⅓`, `½`, `⅔`, `¾`) for imperial/cup units and rounded decimals for metric units.
* **Interactive Checklists & Cooking Mode (`ingredients-card.tsx`, `instructions-card.tsx`, `recipe-topbar.tsx`):**
  * Clickable ingredient checkboxes with checked item counter.
  * Step-by-step instruction checkboxes with a visual progress bar, reset button, wait-time badges (`⏱`), total wait-time summary, and per-step photos.
  * **Cooking Mode** toggle enlarges ingredient and step typography and highlights the current active step.
* **Hero, Prep Notes, Tips & Trial Log (`recipe-hero.tsx`, `trial-notes.tsx`):** Photo gallery switcher, YouTube & original source links, "Before Starting" callout box, collapsible "Tips" drawer, and chronological trial/test notes timeline.
* **Native Link Sharing (`recipe-topbar.tsx`):** Uses the browser Web Share API (`navigator.share`) with automatic clipboard URL copy fallback.

---

## 6. Data Structure (JSON Schema)
Every recipe file in `my-recipe-data` follows the schema typed in `src/lib/recipes.ts`:

```json
{
  "title": "String (English title; supports Hebrew)",
  "hebrew_title": "String (Optional Hebrew title)",
  "description": "String",
  "category": "String ('Cakes' | 'Pies, Tarts & Crumbles' | 'Cookies & Bites' | 'Sweet Pastries' | 'Breads & Rolls' | 'Savory Mains' | 'Soups' | 'Sides' | 'Basics, Doughs & Fillings' | 'Ice Cream')",
  "tags": ["Array", "of", "Strings"],
  "images": ["Array of Cloudinary URL Strings"],
  "original_url": "String (Optional URL to original source)",
  "youtube_url": "String (Optional YouTube video URL)",
  "before_starting": ["Array of prep notes and warnings"],
  "tips": ["Array of helpful tips and tricks"],
  "ingredients": [
    {
      "section": "String (optional)",
      "items": [
        {
          "name": "String",
          "metric_amount": 400,
          "metric_unit": "grams",
          "imperial_amount": 3.25,
          "imperial_unit": "cups",
          "amount": 0,
          "unit": ""
        }
      ]
    }
  ],
  "instructions": [
    {
      "section": "String (optional)",
      "steps": [
        {
          "title": "String (optional bold step title)",
          "text": "String representing the step",
          "wait_time_minutes": 0,
          "image": ["Array of Cloudinary URL Strings (or single URL string)"]
        }
      ]
    }
  ],
  "trial_notes": [
    {
      "date": "YYYY-MM-DD",
      "note": "String"
    }
  ]
}
```

---

## 7. Local Development & Scripts

```bash
# Start local Vite dev server
npm run dev

# Build production bundle to dist/
npm run build

# Preview production build locally
npm run preview

# Run ESLint
npm run lint

# Scrape a recipe URL into structured JSON using Gemini
cd scraper
node scrape.js <recipe_url>
```

---

## 8. Pending Roadmap
* **HTML Blob Exporter:** Replace the placeholder `exportHtml()` alert in `src/CulinaryNotebook.jsx` with a standalone offline HTML file download for the active recipe.
* **Server-Side GitHub Proxy:** Move `VITE_GITHUB_TOKEN` behind a Vercel Serverless Function (`/api/...`) so the GitHub PAT is no longer exposed in the client bundle.
* **Ingredient-Level Search:** Include flattened ingredient keywords in `_index.json` so catalog search can match recipes by ingredient as well as title, category, and tags.
