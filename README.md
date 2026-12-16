# Admin Panel Template

A production-ready **Next.js 15** admin panel template with authentication, dark/light mode, responsive sidebar, and a full suite of reusable UI components. Built with TypeScript, Tailwind CSS, shadcn/ui, and Zustand.

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS + CSS Variables (shadcn/ui) |
| Components | shadcn/ui (Radix primitives) |
| State Management | Zustand (persisted) |
| Data Fetching | TanStack React Query |
| Tables | TanStack React Table |
| Forms | React Hook Form + Zod validation |
| HTTP Client | Axios (with interceptors & token refresh) |
| Auth | JWT sessions via jose (encrypted cookies) |
| Dark Mode | next-themes (system/light/dark) |
| Rich Text | TipTap Editor |
| Animation | Framer Motion |
| Icons | Lucide React + Custom CSS mask icons |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment variables
cp .env.example .env.local

# 3. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The template runs in **Demo Mode** when `NEXT_PUBLIC_API_BASE_URL` is not set - login works without a backend.

---

## Project Structure

```
app/
+-- layout.tsx              # Root layout (fonts, metadata, providers)
+-- page.tsx                # Redirects to /dashboard
+-- not-found.tsx           # 404 page
+-- globals.css             # CSS variables, brand colors, dark mode
+-- (auth)/                 # Auth routes (sign-in, forgot-password)
|   +-- layout.tsx
+-- (main)/                 # Protected routes (requires session)
    +-- layout.tsx          # Session guard + sidebar/navbar shell
    +-- dashboard/
        +-- page.tsx        # Welcome dashboard

components/
+-- common/                 # Shared components
|   +-- ThemeToggle.tsx     # Dark/light mode toggle button
|   +-- navbar/             # Top navigation bar
|   +-- sidebar/            # Desktop + mobile sidebar
|   +-- table/              # DataTable with pagination
|   +-- filters/            # Filter modal, chips, dropdowns
|   +-- dropdowns/          # Bulk actions, export, filter
|   +-- ...                 # Modals, breadcrumbs, image upload, etc.
+-- auth/                   # Login form, forgot password steps
+-- layout/                 # Layout wrappers (auth, main)
+-- providers/              # ReactQuery + ThemeProvider
+-- ui/                     # shadcn/ui primitives

lib/
+-- config/
|   +-- template.config.ts  # Central branding config (name, logos, auth page)
+-- constants/
|   +-- colors.ts           # Brand color constants (single source of truth)
|   +-- theme.ts            # UI style constants (buttons, inputs, sidebar, tabs)
+-- authentication.ts       # JWT session management (server actions)
+-- axios.ts                # Axios instance with auth interceptors
+-- utils.ts                # cn() utility

data/
+-- sidebar.ts              # Sidebar navigation items (add your modules here)

store/
+-- authStore.ts            # Auth state (Zustand, persisted to sessionStorage)

types/
+-- common.ts               # Shared API response types
+-- notifications.ts        # Notification types
+-- dto/                    # Data transfer objects (auth DTOs)
```

---

## Customization

### Branding

Edit `lib/config/template.config.ts`:

```ts
export const templateConfig = {
  appName: "Your App Name",
  appDescription: "Your description",
  appVersion: "v1.0.0",
  logos: {
    desktop: "/desktop-logo.svg",
    mobile: "/mobile-logo.svg",
    auth: "/auth-logo.svg",
    tabIcon: "/images/tab-logo.png",
  },
  auth: {
    gradient: "linear-gradient(...)",
    tagline: "\"Your tagline here.\"",
    attribution: "YOUR TEAM",
  },
};
```

### Brand Colors

Edit `lib/constants/colors.ts` to change the brand color palette, then update the matching CSS variables in `app/globals.css`:

```css
:root {
  --brand-primary: #E60076;
  --brand-primary-hover: #F6339A;
  --brand-primary-light: #FDF2F8;
  --brand-primary-medium: #FCE7F3;
}
```

### Dark Mode

Dark mode is built-in via `next-themes`. The `<ThemeToggle />` component is already in the navbar. You can place it anywhere:

```tsx
import ThemeToggle from "@/components/common/ThemeToggle";

<ThemeToggle />            // Icon only (default)
<ThemeToggle showLabel />  // With label
<ThemeToggle size="sm" />  // Small size
<ThemeToggle size="lg" />  // Large size
```

### Adding a New Module

1. **Create the route** - add `app/(main)/your-module/page.tsx`
2. **Add sidebar item** - edit `data/sidebar.ts`:
   ```ts
   {
     id: 2,
     type: "link",
     title: "Your Module",
     icon: "your-icon",
     value: "your-module",
     url: "/your-module",
   },
   ```
3. **Create components** - add under `components/your-module/`

### Connecting Your API

1. Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
2. The Axios instance at `lib/axios.ts` auto-attaches auth tokens and handles 401 refresh
3. React Query uses a default query function - pass the endpoint path as the query key
4. See `docs/backend-integration.md` for the full step-by-step guide

---

## What is Included

- **Authentication** - Sign-in, forgot password (3-step: email, OTP, reset), remember me
- **Session Management** - Server-side JWT cookies, auto token refresh, demo mode
- **Layout** - Responsive sidebar (desktop + mobile sheet), top navbar, breadcrumbs
- **Dark Mode** - System/light/dark with reusable toggle button
- **UI Components** - 30+ shadcn/ui components, DataTable, rich text editor, image upload, modals (success/warning/failed/delete), form stepper, media player, pagination, filters, dropdowns
- **Form Handling** - React Hook Form + Zod schemas with validation styling
- **State** - Zustand stores with persistence, React Query with default query function

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | No | Backend API URL. Empty = Demo Mode |
| `BASE_URL` | No | Server-side API URL fallback |
| `JWT_SECRET` | Yes (prod) | JWT signing key. Defaults to `"secret123"` in dev |
| `NEXT_PUBLIC_APP_NAME` | No | Override app name from config |

---

## Scripts

```bash
npm run dev       # Start dev server (Turbopack)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint
npm run lint:fix  # Auto-fix lint issues
npm run format    # Format with Prettier
```
