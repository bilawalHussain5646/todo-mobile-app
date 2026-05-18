# AuraTask 🔮✨ — Premium Universal Productivity Portal

A universal, premium task management application designed for **Web, iOS, and Android**. Built with **React Native, Expo, and TypeScript**, AuraTask delivers a visually stunning productivity space wrapped in glassmorphism aesthetics, harmonious color palettes, fluid micro-animations, and dynamic data diagnostics.

---

## 🌟 Visual Philosophy & Premium Aesthetics

AuraTask is designed to provide an interface that feels responsive, responsive, and beautifully alive:
*   **Glassmorphic Design:** Translucent UI elements with subtle borders (`#6366F125` Indigo borders) and gradients that blend elegantly into dark and light backgrounds.
*   **Aura Themes:** Deep Indigo, Pink, Emerald, Amber, and Purple tailored color tokens providing rich visual indicators for tasks and priority states.
*   **Micro-Animations:** Fluid layout transitions powered by **React Native Reanimated** and haptic-aligned interaction states.
*   **Universal Tabbed Layout:** Adaptive navigation using platform-specific tab containers—desktop-side layout for large web viewports and sticky tab bars for mobile browsers.

---

## 🚀 Key Features

### 1. Daily Task Capture Hub
*   **Dynamic Search & Sorting:** Live search filtering and custom sort options (by **Due Date**, **Priority**, or **Creation Time**).
*   **Horizontal Filter Pills:** Scrollable categories allowing quick focus on `All`, `Active`, `Completed`, `High Priority`, or `Overdue` tasks.
*   **Rich Subtask Management:** Tasks support checklist steps with auto-completing parent tasks when all subtasks are checked.
*   **Dynamic Drawer Modal:** Capture and Edit tasks in a beautiful drawer panel that centers as a card popup on desktop viewports and slides up as a bottom sheet on mobile devices.

### 2. Aura Diagnostics (Analytics)
*   **Zen Productivity Meter:** Automatically calculates and displays your "Productivity Level" based on active and completed task saturations.
*   **Interactive Grid Stats:** Real-time feedback for **Total Tasks**, **Completed**, **Active**, and **Overdue** tasks.
*   **Category Breakdowns:** Progress-bar breakdowns showing the task saturation percentage across different workspace sectors.

### 3. Category Synthesizer & Decimator
*   **Sector Synthesis:** Dynamically establish custom workspace sectors/categories with fully customizable names, color dots, and iconic glyph selections.
*   **Sector Decimator:** Allows deletion of custom-created sectors while preserving permanent core sectors (Work, Personal, Wellness) for system integrity.

### 4. Local-First Cache Persistence
*   **AsyncStorage Sync:** Seamless offline availability. Your tasks, custom sectors, and configuration values persist securely across sessions using `@react-native-async-storage/async-storage`.

---

## 📱 Mobile-First Responsive Architecture

AuraTask features a customized responsive design that perfectly scales across different screen form factors (from small viewports $< 600\text{px}$ up to large desktop screens):
*   **Horizontal Scrolling Bounds:** Pill selection ScrollViews are wrapped in hidden overflow layout boxes (`overflow: 'hidden'`) to ensure scrollbars never overlap adjacent filter buttons or clip.
*   **Adaptive Padding & Typography:** Dynamically adapts cards, margins, paddings, and header sizes based on screen width via `useWindowDimensions`.
*   **Desktop Centering:** Sections are constrained to a clean maximum width of `800px` and centered on desktop screens, preventing visual stretching on wide displays.
*   **Responsive Modals:** The Create/Edit task popup acts as a centered, card-style desktop modal and switches dynamically to an optimized slide-up bottom drawer on mobile screen heights.

---

## 🛠️ Project Structure

The project has a modular layout with typescript compilation and path alias mapping (`@/*`):

```text
├── assets/                     # Splash images, favicon, icons, and logo-glow
├── src/
│   ├── app/                    # File-based routing pages
│   │   ├── _layout.tsx         # Main layout wrapper, provider and splash loader
│   │   ├── index.tsx           # Tasks captures and listings Screen
│   │   └── explore.tsx         # Analytics and settings Screen
│   ├── components/             # Reusable UI widgets and custom layout tabs
│   │   ├── app-tabs.web.tsx    # Responsive sticky bottom navigation for web
│   │   ├── app-tabs.tsx        # Bottom tab bar navigation for native iOS/Android
│   │   ├── themed-view.tsx     # Custom themed background container
│   │   ├── themed-text.tsx     # Custom typographies (displays, headers, code)
│   │   └── animated-icon.tsx   # Custom micro-animations & splash screen overlays
│   ├── context/
│   │   └── todo-context.tsx    # Global state management and AsyncStorage cache sync
│   ├── constants/
│   │   └── theme.ts            # Harmonious color tokens and spacing metrics
│   └── hooks/
│       ├── use-theme.ts        # Dark/light mode theme provider hook
│       └── use-color-scheme.ts # Color-scheme mode detector
├── package.json                # Dependency packages and run scripts
└── tsconfig.json               # Path alias and compilation configs
```

---

## 🏁 Getting Started

### 1. Clone & Install Dependencies
First, clone this repository and install the standard dependencies:
```bash
git clone https://github.com/bilawalHussain5646/todo-mobile-app.git
cd todo-mobile-app
npm install
```

### 2. Start Development Server
Run the local dev server (Expo Go/Web):
```bash
npm run start
```
*   Press **`w`** to open the app in your Web Browser.
*   Press **`a`** to open in Android Emulator.
*   Press **`i`** to open in iOS Simulator.

### 3. Verification & Lints
To check for typescript or coding standards:
```bash
# Verify TypeScript compilation with no errors
npx tsc --noEmit

# Run project lints
npm run lint
```

### 4. Build for Production
To export and package the optimized static production bundle:
```bash
npx expo export
```
The output will be placed in the `/dist` directory, fully optimized and ready for deployment.
