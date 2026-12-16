# Dark Mode Implementation Guide

This template uses **next-themes** with Tailwind CSS's class-based dark mode strategy. This guide explains how the system works and how to build dark mode-compatible components.

---

## Architecture Overview

### Tech Stack

- **next-themes 0.4.4** — Handles theme state (system/light/dark), persistence, SSR hydration
- **Tailwind CSS 3.4+ dark mode** — Class-based strategy (`dark:` variants)
- **CSS Custom Properties** — Semantic tokens for colors that auto-adapt to theme

### How It Works

1. **ThemeProvider** wraps the app in `components/providers/ReactQueryProvider.tsx`:
   ```tsx
   <ThemeProvider
     attribute="class"
     defaultTheme="system"
     enableSystem
     disableTransitionOnChange
   >
     {children}
   </ThemeProvider>
   ```

2. When theme changes, `next-themes` adds/removes the `dark` class on `<html>`:
   ```html
   <!-- Light mode -->
   <html class="">...</html>
   
   <!-- Dark mode -->
   <html class="dark">...</html>
   ```

3. Tailwind's `dark:` variants activate when `.dark` is present:
   ```tsx
   <div className="bg-white dark:bg-slate-950">
   ```

4. CSS custom properties flip automatically:
   ```css
   :root {
     --brand-primary: #E60076;
   }
   
   .dark {
     --brand-primary: #F6339A; /* Lighter for dark backgrounds */
   }
   ```

---

## Using the ThemeToggle Component

The `ThemeToggle` component is already integrated in the navbar. You can place it anywhere:

```tsx
import ThemeToggle from "@/components/common/ThemeToggle";

// Icon only (default)
<ThemeToggle />

// With label ("Light"/"Dark")
<ThemeToggle showLabel />

// Size variants
<ThemeToggle size="sm" />
<ThemeToggle size="md" /> // default
<ThemeToggle size="lg" />

// Custom styling
<ThemeToggle className="absolute top-4 right-4" />
```

---

## Implementing Dark Mode in Components

### Method 1: Tailwind Dark Variants (Recommended)

Use `dark:` prefixes on Tailwind classes:

```tsx
export default function MyComponent() {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700">
      <h2 className="text-gray-900 dark:text-white">
        Hello World
      </h2>
      <p className="text-gray-600 dark:text-gray-400">
        This works in both themes.
      </p>
    </div>
  );
}
```

**Color Palette Guidelines:**

| Element | Light Mode | Dark Mode |
|---------|-----------|-----------|
| Backgrounds | `bg-white`, `bg-gray-50` | `dark:bg-slate-900`, `dark:bg-slate-950` |
| Cards/Surfaces | `bg-white`, `bg-gray-100` | `dark:bg-slate-800`, `dark:bg-slate-900` |
| Borders | `border-gray-200`, `border-gray-300` | `dark:border-slate-700`, `dark:border-slate-800` |
| Primary Text | `text-gray-900` | `dark:text-white`, `dark:text-gray-100` |
| Secondary Text | `text-gray-600`, `text-gray-700` | `dark:text-gray-400`, `dark:text-gray-300` |
| Muted Text | `text-gray-500` | `dark:text-gray-500`, `dark:text-gray-600` |

### Method 2: Semantic Tailwind Classes (shadcn/ui)

Use shadcn/ui's semantic classes that auto-adapt:

```tsx
export default function MyCard() {
  return (
    <div className="bg-card text-card-foreground border">
      <h3 className="text-foreground">Card Title</h3>
      <p className="text-muted-foreground">Card description</p>
    </div>
  );
}
```

These map to CSS variables defined in `app/globals.css` that change with the theme.

### Method 3: CSS Custom Properties (Brand Colors)

For brand colors, use CSS variables:

```tsx
export default function BrandButton() {
  return (
    <button className="bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white">
      Click Me
    </button>
  );
}
```

The values auto-flip in dark mode (defined in `globals.css`):

```css
:root {
  --brand-primary: #E60076;       /* Darker pink for light mode */
  --brand-primary-hover: #F6339A; /* Medium pink */
}

.dark {
  --brand-primary: #F6339A;       /* Lighter pink for dark mode */
  --brand-primary-hover: #E60076; /* Darker pink */
}
```

---

## Best Practices

### ✅ DO

1. **Always provide dark variants** for custom colors:
   ```tsx
   <div className="bg-blue-500 dark:bg-blue-600">
   ```

2. **Use semantic classes** when available:
   ```tsx
   <p className="text-foreground">       // ✅ Auto-adapts
   <div className="bg-background">       // ✅ Auto-adapts
   ```

3. **Test in both themes** — toggle with `ThemeToggle` during development

4. **Use opacity for subtle effects** instead of hard-coded colors:
   ```tsx
   <div className="bg-black/5 dark:bg-white/5">  // ✅
   ```

5. **Group dark variants together** for readability:
   ```tsx
   className={cn(
     "bg-white text-gray-900 border-gray-200",
     "dark:bg-slate-900 dark:text-white dark:border-slate-700"
   )}
   ```

### ❌ DON'T

1. **Don't use hardcoded hex colors** without dark variants:
   ```tsx
   <div className="bg-[#E5E7EB]">  // ❌ Won't adapt
   ```

2. **Don't forget hover/focus states** in dark mode:
   ```tsx
   <button className="hover:bg-gray-100">  // ❌ Missing dark:hover:
   ```

3. **Don't rely on system defaults** — always specify both:
   ```tsx
   <div className="text-black">  // ❌ Will look bad in dark mode
   ```

---

## Common Patterns

### Card Component

```tsx
export function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(
      "rounded-lg border p-6 shadow-sm",
      "bg-white border-gray-200",
      "dark:bg-slate-900 dark:border-slate-700"
    )}>
      {children}
    </div>
  );
}
```

### Input Component

```tsx
export function Input(props: InputProps) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-md border px-3 py-2",
        "bg-white border-gray-300 text-gray-900",
        "placeholder:text-gray-500",
        "focus:ring-2 focus:ring-[var(--brand-primary)]",
        "dark:bg-slate-950 dark:border-slate-700 dark:text-white",
        "dark:placeholder:text-gray-600",
        props.className
      )}
    />
  );
}
```

### Button Component

```tsx
export function Button({ children, variant = "primary" }: ButtonProps) {
  return (
    <button className={cn(
      "px-4 py-2 rounded-md font-medium transition-colors",
      variant === "primary" && [
        "bg-[var(--brand-primary)] text-white",
        "hover:bg-[var(--brand-primary-hover)]",
      ],
      variant === "secondary" && [
        "bg-gray-100 text-gray-900",
        "hover:bg-gray-200",
        "dark:bg-slate-800 dark:text-white",
        "dark:hover:bg-slate-700",
      ]
    )}>
      {children}
    </button>
  );
}
```

### Modal/Dialog Component

```tsx
export function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 dark:bg-black/70" />
      
      {/* Content */}
      <div className={cn(
        "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
        "w-full max-w-lg rounded-lg p-6",
        "bg-white border-gray-200",
        "dark:bg-slate-900 dark:border-slate-700"
      )}>
        {children}
      </div>
    </div>
  );
}
```

### Navigation/Sidebar Item

```tsx
export function NavItem({ active }: { active: boolean }) {
  return (
    <a className={cn(
      "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors",
      active && [
        "bg-[var(--brand-primary-light)] text-[var(--brand-primary)]",
        "dark:bg-[var(--brand-primary-medium)]",
      ],
      !active && [
        "text-gray-700 hover:bg-gray-100",
        "dark:text-gray-300 dark:hover:bg-slate-800",
      ]
    )}>
      Dashboard
    </a>
  );
}
```

---

## Programmatic Theme Access

Use the `useTheme` hook from `next-themes` to access/control theme state:

```tsx
"use client";

import { useTheme } from "next-themes";

export function ThemeAwareComponent() {
  const { theme, setTheme, systemTheme, resolvedTheme } = useTheme();
  
  // theme: "light" | "dark" | "system"
  // resolvedTheme: actual active theme ("light" | "dark")
  // systemTheme: OS preference ("light" | "dark")
  
  return (
    <div>
      <p>Current theme: {theme}</p>
      <p>Resolved to: {resolvedTheme}</p>
      
      <button onClick={() => setTheme("light")}>Light</button>
      <button onClick={() => setTheme("dark")}>Dark</button>
      <button onClick={() => setTheme("system")}>System</button>
    </div>
  );
}
```

**Note:** `useTheme` only works in Client Components (`"use client"`)

---

## Avoiding Flash of Unstyled Content (FOUC)

The template is already configured to prevent FOUC:

1. **ThemeProvider script** injects before hydration (handled by `next-themes`)
2. **suppressHydrationWarning** on `<html>` in `app/layout.tsx`:
   ```tsx
   <html lang="en" suppressHydrationWarning>
   ```
3. **disableTransitionOnChange** prevents flickering during theme switch

---

## Testing Checklist

Before merging new components, verify:

- [ ] Component looks good in **light mode**
- [ ] Component looks good in **dark mode**
- [ ] All text is readable in both themes (sufficient contrast)
- [ ] Hover/focus states work in both themes
- [ ] Border colors are visible in both themes
- [ ] Icons have proper colors in both themes
- [ ] Custom colors have dark variants defined
- [ ] No hardcoded colors without alternatives

---

## Examples from the Codebase

See these files for real-world examples:

- `components/common/navbar/Navbar.tsx` — Header with theme toggle
- `components/common/sidebar/Sidebar.tsx` — Sidebar with active states
- `components/common/ThemeToggle.tsx` — Theme switcher component
- `components/auth/LoginForm.tsx` — Form with inputs/buttons
- `app/(main)/dashboard/page.tsx` — Cards and layout
- `components/ui/button.tsx` — shadcn/ui button with variants

All components follow the patterns above and work seamlessly in both themes.

---

## Customizing Theme Colors

To change the brand colors for dark mode:

1. Edit `lib/constants/colors.ts` (TypeScript constants)
2. Edit `app/globals.css` `:root` and `.dark` blocks (CSS variables)
3. Both files must stay in sync

Example — changing to blue theme:

**colors.ts:**
```ts
export const BRAND_COLORS = {
  primary: "#3B82F6",       // blue-500
  primaryHover: "#2563EB",  // blue-600
  primaryLight: "#EFF6FF",  // blue-50
  primaryMedium: "#DBEAFE", // blue-100
};
```

**globals.css:**
```css
:root {
  --brand-primary: #3B82F6;
  --brand-primary-hover: #2563EB;
  --brand-primary-light: #EFF6FF;
  --brand-primary-medium: #DBEAFE;
}

.dark {
  --brand-primary: #60A5FA;       /* blue-400 (lighter for dark) */
  --brand-primary-hover: #3B82F6; /* blue-500 */
  --brand-primary-light: rgba(59, 130, 246, 0.1);
  --brand-primary-medium: rgba(59, 130, 246, 0.2);
}
```

All components using `var(--brand-primary)` will automatically update.

---

_Last updated: February 2026_
