# World Weave Carpets — Design System (`DESIGN.md`)

Single source of truth for all visual and UI decisions across the website.
**Reference Foundation**: Extracted directly from live stylesheets and DOM of `https://websitedemos.net/furniture-haven-04/` (inspected at `1440×900` desktop viewport).

---

## Strict Rules for All Future Edits

1. **Always read and follow this file** before modifying any page or component.
2. **No ad-hoc styles**: Do not introduce new colors, font families, arbitrary spacing values, border radii, or one-off shadows outside this file.
3. **Preserve layout patterns**: Do not redesign unrelated sections or break existing layout patterns when making targeted fixes.
4. **Honest token provenance**: All tokens below come directly from the reference site's stylesheets/DOM. Any value not rendered on the reference homepage (e.g., form inputs, secondary badges) is explicitly marked as *not directly rendered* with its closest stylesheet match noted.

---

## 1. Color Palette

### Background & Surface Colors
| Role | Exact Value | Reference CSS Variable | Usage |
|---|---|---|---|
| Page Background (Canvas) | `#F1EEEA` | `--ast-global-color-5` | Primary page background (`body`), header bar, `Sale!` badge fill |
| Surface / Card | `#FFFFFF` | `--ast-global-color-4` | Elevated feature cards, footer background, dropdown menus, product photography ground |
| Dark Surface / Scrim | `#111318` | `--ast-global-color-7` | Dark photo banner overlay at `35%` opacity (`rgba(17, 19, 24, 0.35)`), primary dark fills |
| Input / Subtle Surface *(fallback)* | `#F9FAFB` | `--ast-comment-inputs-background` | Global stylesheet default for form inputs *(not rendered on reference homepage; `#FFFFFF` on focus)* |

### Primary & Accent Colors
| Role | Exact Value | Reference CSS Variable | Usage |
|---|---|---|---|
| Primary Action (Ink / Outline) | `#111318` | `--ast-global-color-2` | Primary outline button border & text; solid hover fill on light surfaces; cart count badge fill |
| Primary Hover (Dark Surface) | `#FFFFFF` | `--ast-global-color-4` | Inverse outline button hover fill (with `#111318` text) on dark photo banners |
| Brand Accent (Terracotta / Bronze) | `#A47E62` | `--ast-global-color-0` | Eyebrow `h6` headings, base links, footer nav links, dropdown top border (`2px`), scroll-to-top button |
| Accent Hover (Warm Tan) | `#BA9173` | `--ast-global-color-1` | Link hover/focus, active/hovered header nav links, footer link hover |

### Border Colors
| Role | Exact Value | Reference CSS Variable | Usage |
|---|---|---|---|
| Default Hairline / Divider | `rgba(0, 0, 0, 0.11)` *(closest solid on `#F1EEEA`: `#D7D4D0`)* | `--ast-global-color-6` / `--ast-border-color` | Vertical column dividers (`1px`), below-footer top hairline (`1px`), input borders |
| Primary Button Border (Light) | `#111318` | `--ast-global-color-2` | `1px solid` rectangular outline buttons on light surfaces |
| Inverse Button Border (Dark) | `#FFFFFF` | `--ast-global-color-4` | `1px solid` rectangular outline buttons on dark photo banners |
| Accent Top Border | `#A47E62` | `--ast-global-color-0` | `2px solid` top border on navigation dropdown menus |

### Text Colors
| Role | Exact Value | Reference CSS Variable | Usage |
|---|---|---|---|
| Primary Text (Headings) | `#111318` | `--ast-global-color-2` | `h2`–`h5`, product card titles, site title, icons |
| Secondary Text (Body) | `#5F646F` | `--ast-global-color-3` | `body`, paragraphs, default header nav links, product prices, footer copyright, `Sale!` badge text |
| Muted Text (Metadata) | `#5F646F` at `60%` opacity (`rgba(95, 100, 111, 0.6)`) / `50%` opacity for strikethrough prices | `--ast-global-color-3` + `opacity` | Product categories (`0.6`), original `<del>` prices (`0.5`). *(Theme also defines `#94A3B8` as `--ast-global-color-8`)* |
| Ghost Hero Display Text | `rgba(0, 0, 0, 0.11)` | `--ast-global-color-6` | Oversized background hero `h1` watermark |
| Accent Text | `#A47E62` | `--ast-global-color-0` | Eyebrow `h6` labels, footer nav links |
| Inverse Text | `#FFFFFF` | `--ast-global-color-4` | Headings/copy on dark photo banners, cart count badge text, scroll-to-top chevron |

---

## 2. Typography

### Font Families
- **Display / Headings**: `'Abril Fatface', display, serif` (weight `400`) — `h1`–`h5`, product card titles.
- **Body / UI**: `'Poppins', sans-serif` (weights `400`, `500`, `700`) — `body`, paragraphs, `h6` eyebrows, nav links, buttons, prices, badges, footer.

### Type Scale, Weights, Line Heights & Letter Spacing
| Element | Font Family | Desktop Size | Tablet / Mobile | Weight | Line Height | Letter Spacing | Transform |
|---|---|---|---|---|---|---|---|
| Hero Ghost `h1` | Abril Fatface | `175px` (`10.9375rem`) | `110px` / `50px` | `400` | `0.75em` | `0` | `uppercase` |
| Section `h2` | Abril Fatface | `68px` (`4.25rem`) | `45px` / `27px` | `400` | `0.85em` | `0` | `uppercase` |
| Sub-heading `h3` | Abril Fatface | `49px` (`3.0625rem`) | `29px` / `24px` | `400` | `1.3em` | `0` | `none` |
| Sub-heading `h4` | Abril Fatface | `39px` (`2.4375rem`) | `26px` / `22px` | `400` | `1.2em` | `0` | `none` |
| Lead `h5` | Abril Fatface | `28px` (`1.75rem`) | `22px` / `19px` | `400` | `1.2em` | `0` | `none` |
| Eyebrow `h6` | Poppins | `16px` (`1rem`) | `14px` / `14px` | `400` | `1.25em` | `2px` | `uppercase` |
| Body / Paragraph | Poppins | `16px` (`1rem`) | `14px` / `14px` | `400` | `1.65em` | `0` | `none` |
| Header Nav Links | Poppins | `16px` (`1rem`) | `14px` | `400` | `80px` (bar height) | `0` | `none` |
| Buttons | Poppins | `16px` (`1rem`) | `14px` (`≤921px`) | `500` | `1em` | `2px` | `uppercase` |
| Product Category | Poppins | `13.6px` (`0.85em`) | `12px` | `400` | `1.3` | `0` | `none` |
| Product Title | Abril Fatface | `22px` (`1.375rem`) | `20px` | `400` | `1.2em` | `0` | `capitalize` |
| Product Price | Poppins | `14.4px` (`0.9em`) | `14px` | `700` (`400` for `<del>`) | `1.3` | `0` | `none` |
| `Sale!` Badge | Poppins | `13.9px` (`0.87em`) | `12px` | `500` | `1.2` | `0` | `none` |
| Footer Copyright | Poppins | `14px` (`0.875rem`) | `14px` | `400` | `1.5` | `0` | `none` |

---

## 3. Layout, Spacing, Radius & Shadows

### Container Max-Widths
- **Standard Content Container**: `1200px` (`--ast-normal-container-width` / `--container-max-width`), horizontal padding `35px` on desktop (`20px–24px` on mobile).
- **Narrow Editorial Container**: `73%` of viewport (`~1040px` at `1440px`, `--ast-narrow-container-width: 750px` for prose).
- **Wide / Featured Wrapper**: `86%` of viewport (`~1225px` at `1440px`, or full-bleed parent with `7%` horizontal padding).

### Grid & Column Structure
- **Product Grid**: 4 columns on desktop (`grid-template-columns: repeat(4, 1fr)`), `20px` column gap, `40px` (`2.5em`) row bottom margin. Collapses to 2 columns on tablet/mobile and 1 column on small phones.
- **Editorial 2-Column Splits**: `50% / 50%` split with `5%` inner horizontal gutter and a `1px solid rgba(0, 0, 0, 0.11)` vertical hairline divider on the right column.
- **Footer Grid**: 3-column centered-wide grid (`1fr 3fr 1fr`, `max-width: 1200px`, vertically centered).
- **Category Grid**: *Not present on the reference homepage* — when used on our site, reuse the 4-column (`20px` gap) or 3-column sharp-corner grid pattern.

### Section Vertical Padding
- **Standard editorial & product sections**: `7%–8%` top/bottom (`~96px–115px` on `1440px` desktop; scale to `48px–64px` on mobile).
- **Full-bleed dark photo banners**: `12%–18%` vertical padding (`~160px–240px` on desktop) with asymmetric left/right padding (`50%` offset on one side for split-text-over-photo bands).
- **Featured overlapping card**: `7%` inner padding on `#FFFFFF` surface.
- **Footer**: Primary row `45px 0`; bottom copyright bar `20px 0`.

### Border Radius (Sharp Editorial Aesthetic)
- **Default (`0px`)**: Buttons, product cards, product images, featured white cards, hero media, scroll-to-top button.
- **Inputs *(stylesheet fallback)***: `2px`.
- **`Sale!` Pill Badge**: `20px` (`rounded-full` pill).
- **Cart Count Circle**: `99px` (`rounded-full`).

### Shadow Style (Predominantly Flat)
- **Flat (`none`)**: Product cards (resting and hover), buttons, navbar, featured white cards, scroll-to-top button.
- **`Sale!` Badge**: `0 4px 4px rgba(0, 0, 0, 0.15)`.
- **Cart Count Badge**: `1px 1px 3px 0px rgba(0, 0, 0, 0.3)`.
- **Navigation Dropdown (`.sub-menu`)**: `0px 4px 10px -2px rgba(0, 0, 0, 0.1)`.

---

## 4. Component Patterns

### Navbar
- **Height & Surface**: `min-height: 80px`, solid `#F1EEEA` background, `0px` bottom border, flat (`none` shadow), non-sticky on reference site.
- **Structure**: `margin: 0 5%`, inner `padding: 0 35px`, 3-zone row: logo left (`~210×39px`), centered horizontal nav links (`padding: 0 1em`, `16px` Poppins `#5F646F`, hover/active `#BA9173`), cart icon right (`#111318`).
- **Cart Count Badge**: `18×18px` circle (`border-radius: 99px`), `#111318` fill, `#FFFFFF` `11px` bold text, positioned `top: -10px; right: -12px`.
- **Dropdown Menu**: `#FFFFFF` background, `2px solid #A47E62` top border, `0px 4px 10px -2px rgba(0, 0, 0, 0.1)` shadow.
- *Note*: No search icon is rendered in the reference navbar.

### Hero Section
- **Layout**: Centered vertical stack on `#F1EEEA` canvas, `padding-top: 5%`.
- **Signature Visual**: Oversized uppercase ghost `h1` (`175px` Abril Fatface in `rgba(0, 0, 0, 0.11)`) overlapped by a centered square editorial photograph (`30vw` wide, `margin-top: -10%`, `0px` radius).
- *Note*: No eyebrow badge, dark scrim, or CTA button is rendered in the reference hero. (Dark photo CTA banners appear further down the page with `#111318` at `35%` opacity scrim, `#FFFFFF` headings, and inverse outline buttons.)

### Buttons
- **Shape & Spacing**: Rectangular (`0px` radius), `padding: 15px 27px`, `1px solid` border, `16px` Poppins `500`, `uppercase`, `letter-spacing: 2px`, `line-height: 1em`.
- **Primary Outline (on `#F1EEEA` / `#FFFFFF`)**: `border: 1px solid #111318`, `color: #111318`, `background: transparent` → **Hover/Focus**: `background: #111318`, `color: #FFFFFF`, `border-color: #111318`.
- **Inverse Outline (on dark photo banners)**: `border: 1px solid #FFFFFF`, `color: #FFFFFF`, `background: transparent` → **Hover/Focus**: `background: #FFFFFF`, `color: #111318`, `border-color: #FFFFFF`.
- **Accent Solid Utility (e.g., Scroll-to-Top)**: `background: #A47E62`, `color: #FFFFFF`, `0px` radius → **Hover**: `#BA9173`.

### Product Cards
- **Container**: Vertical flex column, `0px` padding, `0px` radius, flat (`none` shadow on rest and hover), transparent wrapper on `#F1EEEA`.
- **Image**: Portrait aspect ratio `~3:4` (`300×403` / `0.744`), sharp `0px` corners, clean white studio background.
- **Content Stack**:
  1. Category label (`13.6px` Poppins, `#5F646F` at `60%` opacity, `margin-bottom: 0.5em`).
  2. Product title (`22px` Abril Fatface, `#111318`, `line-height: 1.2em`, `capitalize`, `margin-bottom: 0.5em`).
  3. Price (`14.4px` Poppins `700`, `#5F646F`; strikethrough `<del>` at `400` weight & `50%` opacity when on sale).
- *Note*: Reference homepage cards have no quick-add or wishlist overlay buttons; cards remain minimal and flat on hover.

### Badges
- **`Sale!` Badge (observed)**: Positioned `top: 1.5em; left: 1.5em` over product image; `background: #F1EEEA`, `color: #5F646F`, `padding: 0.4em 0.8em`, `border-radius: 20px`, `font-size: 0.87em`, `font-weight: 500`, `box-shadow: 0 4px 4px rgba(0, 0, 0, 0.15)`.
- *Note*: No other badges ("New", "Featured", status tags) are rendered on the reference homepage. When needed, reuse this pill geometry with `#111318`/`#FFFFFF` (high-emphasis) or `#F1EEEA`/`#5F646F` (subtle).

### Inputs *(Not Rendered on Reference Homepage — Global Stylesheet Match)*
No `<input>`, `<textarea>`, or `<select>` elements were rendered on `https://websitedemos.net/furniture-haven-04/`. Closest match from the site's loaded Astra global stylesheet:
- **Field**: `background: #F9FAFB`, `border: 1px solid rgba(0, 0, 0, 0.11)`, `border-radius: 2px`, `padding: 0.75em` (`12px`), `color: #5F646F`, `font-family: 'Poppins', sans-serif`, `font-size: 16px`.
- **Label**: `color: #111318` (`--srfm-color-input-label`), `font-size: 14px`, `font-weight: 500`.
- **Focus**: `background: #FFFFFF`, `border-color: #A47E62`, `outline: none` with visible focus ring `2px solid rgba(164, 126, 98, 0.35)`.

### Footer
- **Background**: Pure `#FFFFFF`.
- **Primary Row**: `max-width: 1200px`, `padding: 45px 0`, `1fr 3fr 1fr` grid — left logo, centered horizontal nav links (`16px` Poppins, `#A47E62`, hover `#BA9173`, `padding: 0 0.5em`), right social icons (`16px–18px`, `#111318`, hover `#A47E62`, `margin: 0 6px`).
- **Bottom Bar**: `padding: 20px 0`, `border-top: 1px solid rgba(0, 0, 0, 0.11)`, centered `14px` `#5F646F` copyright line.

---

## 5. Responsive Breakpoints & Interactive States

### Breakpoints (Aligned to Reference & Tailwind)
| Tier | Reference Threshold | Tailwind Mapping | Key Behavior |
|---|---|---|---|
| Mobile | `≤ 544px` / `≤ 767px` | default / `sm:` (`640px`) | `14px` body, `50px` hero `h1`, `27px` `h2`, 1–2 col grids, stacked editorial splits |
| Tablet | `≤ 921px` / `≤ 1024px` | `md:` (`768px`) / `lg:` (`1024px`) | `14px` buttons, `110px` hero `h1`, `45px` `h2`, `1024px` max container |
| Desktop | `> 1024px` | `xl:` (`1280px`) | `1200px` standard container, 4-col product grid, `175px` hero `h1`, `68px` `h2` |

### Hover & Focus Rules
- **Buttons**: Instant crisp color inversion (`transparent` ↔ solid `#111318` on light, `transparent` ↔ solid `#FFFFFF` on dark), `transition-colors duration-200`.
- **Links & Icons**: `#5F646F` / `#A47E62` / `#111318` → `#BA9173` (or `#A47E62` for dark icons).
- **Keyboard Focus**: Preserve visible focus rings on all interactive elements (`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A47E62] focus-visible:ring-offset-2`).
