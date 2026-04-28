# Pitstop

Pitstop is a mobile-first trip planner for Indian highway routes.

Tagline: **Long drives, broken down beautifully.**

## Stack

- Next.js 14 (App Router)
- TypeScript + strict mode
- Tailwind CSS + shadcn/ui
- Leaflet + react-leaflet (OpenStreetMap)
- Lucide icons + Framer Motion

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env file and update backend URL:

```bash
cp .env.example .env.local
```

3. Run development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

- `NEXT_PUBLIC_API_URL` - Base backend URL for:
  - `GET /api/vehicles`
  - `POST /api/trip/plan`

## Routes

- `/` - Landing planner form
- `/trip` - Trip results with timeline + map

## Notes

- Corridor selector currently supports one option (`DELHI_JAIPUR`) for v1.
- Vehicle list is loaded from backend API.
- Last selected vehicle is stored in `localStorage`.
