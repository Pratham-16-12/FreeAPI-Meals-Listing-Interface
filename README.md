# 🍽️ RecipeVault — FreeAPI Meals Listing Interface

> A beautiful meals & recipes browsing app built with vanilla HTML, CSS, and JavaScript.
> Submitted for **ChaiCode Web Dev Cohort 2026** — FreeAPI Meals Listing Interface.

## ✨ Features

- 🖼️ **Meal cards** — photo, category badge, cuisine badge, tags, ingredient count
- 🔍 **Live search** — filters by meal name, category, cuisine, or ingredients
- 📂 **Category pills** — auto-populated from API (Vegetarian, Chicken, Dessert, etc.)
- 🌍 **Cuisine filter** — dropdown by area/country (Indian, French, Japanese, etc.)
- ↕️ **Sort** — A → Z / Z → A
- ⊞ **Grid / List view** — toggle between masonry grid and list layout
- 🪟 **Recipe modal** — full image, ingredients with measures, step-by-step instructions
- ▶️ **YouTube & Source links** — directly from API data
- 📄 **Pagination** — 9 meals/page, 33 pages (293 total)
- 💀 **Skeleton loader** — shimmer cards while fetching
- 📱 **Fully responsive** — adapts to all screen sizes

## 🔗 API

```
GET https://api.freeapi.app/api/v1/public/meals?page=1&limit=9
```

**Key fields used:**
`strMeal`, `strCategory`, `strArea`, `strMealThumb`, `strInstructions`, `strTags`,
`strIngredient1-20`, `strMeasure1-20`, `strYoutube`, `strSource`

## 🚀 Tech Stack

- **HTML5** — semantic markup, ARIA, OG meta tags
- **Vanilla CSS** — warm earthy food theme (orange/amber), Playfair Display typography
- **Vanilla JavaScript** — ES6+, async/await, client-side filters
- **FreeAPI.app** — [Meals API](https://api.freeapi.app/api/v1/public/meals)

## 📂 Project Structure

```
FreeAPI Meals Listing Interface/
├── index.html   # Hero, controls (search + filters), meal grid, modal
├── style.css    # Warm food-themed design system
├── app.js       # Fetch, filter, sort, modal, pagination
└── README.md    # This file
```

## 🖥️ Running Locally

No build step — pure static files.

```bash
# Option 1: Double-click index.html

# Option 2: VS Code Live Server
# Right-click index.html → Open with Live Server

# Option 3: http-server
npx http-server . -o
```

## 👤 Author

**Pratham Bhardwaj**
- Portfolio: [prathamdev.in](https://prathamdev.in)
- LinkedIn: [linkedin.com/in/pratham16](https://www.linkedin.com/in/pratham16)
- Email: Pratham@prathamdev.in

---

*Built with ❤️ as part of ChaiCode Web Dev Cohort 2026*
