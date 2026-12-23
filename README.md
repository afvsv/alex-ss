# Video Editor Portfolio / Портфолио видеомонтажёра

Минималистичный светлый одностраничный сайт-портфолио для видеомонтажёра (EN / RU) без сборщиков и зависимостей. Открывается двойным кликом по `index.html` и готов к публикации на любой статический хостинг.

---

## Быстрый старт (RU)

### 1. Просмотр локально
- Просто откройте `index.html` в браузере, **или**
- Запустите локальный сервер в папке проекта: `python -m http.server 8000` и откройте `http://localhost:8000`.

### 2. Редактирование имени, текстов, цен и контактов
Все тексты (на английском и русском), список софта и форматов (`about.specs`), расценки (`services.items`), ссылки на соцсети и слоты под видео хранятся в одном файле: **`data/portfolio.js`**.
1. Откройте `data/portfolio.js` в любом текстовом редакторе.
2. Замените `YOUR NAME` / `ВАШЕ ИМЯ`, роль, текст «Обо мне», цены в `services.items`, а также почту (`contact.emailAddress` и `mailto:...`) и соцсети в `contact`.
3. Чтобы добавить Telegram, просто раскомментируйте заготовку `telegram` внутри `contact.socials`.

### 3. Как добавить свои видео (Short-Form 9:16 и Long-Form 16:9)
В `data/portfolio.js` есть две секции: `reel.slots` (3 вертикальных слота `9:16`) и `longform.slots` (2 горизонтальных слота `16:9`).

**Вариант A — Ссылки YouTube / YouTube Shorts / Vimeo (проще всего):**
Вставьте ссылку в поле `src` нужного слота:
```js
src: 'https://www.youtube.com/shorts/XXXXXXXXXXX',
poster: 'auto', // для YouTube подтянет превью автоматически (или укажите путь к своей картинке)
```

**Вариант B — Локальные видеофайлы (`.mp4` / `.webm`):**
1. Положите видеофайлы в папку `assets/videos/` (например, `assets/videos/reel-01.mp4`).
2. При желании положите обложку (`.jpg` / `.webp`) в `assets/posters/` (например, `assets/posters/reel-01.jpg`).
3. Укажите пути в `data/portfolio.js`:
```js
src: 'assets/videos/reel-01.mp4',
poster: 'assets/posters/reel-01.jpg',
```
Пока `src: ''`, на месте видео отображается аккуратная студийная карточка-заглушка.

### 4. Замена аватара
Положите своё квадратное фото (например, `assets/avatar.jpg`) и укажите путь в `data/portfolio.js` → `brand.avatar: 'assets/avatar.jpg'`. Фото автоматически оформляется в круглую монохромную рамку.

### 5. Публикация в интернет (бесплатно)
Перетащите всю папку `video-editor-portfolio` на **Netlify Drop**, **Cloudflare Pages**, **Vercel** или загрузите в **GitHub Pages**.

---

## Quick Start (EN)

### 1. Preview locally
- Double-click `index.html` directly (works over `file://`), **or**
- Run a local server: `python -m http.server 8000` and open `http://localhost:8000`.

### 2. Customize copy, pricing, and contacts
Edit **`data/portfolio.js`** — it is the single source of truth for both `en` and `ru` copy, service rates, contact email, and social buttons.

### 3. Add your videos
Update `reel.slots` (3 vertical `9:16` reels) and `longform.slots` (2 horizontal `16:9` videos) in `data/portfolio.js`:
- **YouTube / Shorts / Vimeo:** paste the full URL into `src` (set `poster: 'auto'` for YouTube thumbnails, or link a custom image).
- **Local MP4 / WebM files:** drop clips into `assets/videos/` and optional cover images into `assets/posters/`, then reference them via relative paths like `'assets/videos/reel-01.mp4'`.

### 4. Replace avatar
Place a square portrait inside `assets/` (e.g. `assets/avatar.jpg`) and set `brand.avatar` in `data/portfolio.js`.

### 5. Deploy
Upload the entire folder as-is to **Netlify Drop**, **Cloudflare Pages**, **Vercel**, or **GitHub Pages** — zero build step required.
