# ⚡ RADICAL CHORES // 80s Retro Chore Tracker

A high-contrast, neon-infused, mobile-first chore engine built with **React + Vite**. Inspired by streamlined daily routine tracking, this app trades soft glowing aesthetics for sharp geometric lines, brutalist borders, and dynamic color-shifting intervals.

Designed for quick mental resets, accountability, and seamless custom imports.

---

## 🕹️ Visual Theme & Intervals

The entire app theme shifts dynamically depending on your active tracking schedule. No soft gradients here—just raw, high-contrast, WCAG 2.2 AA compliant 80s synthwave energy.

- **🔴 DAILY STATUS** -> Radical Magenta (`#FF007F`) // For everyday house resets.
- **🔵 WEEKLY STATUS** -> Electric Cyan (`#00F5FF`) // Day-locked tasks.
- **🟢 MONTHLY STATUS** -> Radioactive Lime (`#39FF14`) // Deep recurring maintenance.
- **🟣 QUARTERLY STATUS** -> Laser Violet (`#9D00FF`) // Seasonal overhauls.

![Chore Tracker Dashboard](/codebases/chore-tracker/src/docs/chore-tracker.png)

---

## 🧠 The Chore Logic Engine

This isn't your standard static calendar. The scheduler handles real-world friction with dedicated grace periods and completion tracking:

### 1. Daily Resets

Daily chores clear out and reset at midnight every night. House resets happen every single day—if you skip it, it clears regardless to keep your dashboard clean for tomorrow.

### 2. The 2-Day Weekly Grace Period

Weekly chores can be locked to a specific target day (e.g., _Toilets on Thursday_).

- **If you complete it on time:** It snaps to the next upcoming Thursday.
- **If you skip/miss it:** It rolls over to Friday, then Saturday.
- **The 2-Day Cap:** If it is skipped for more than **2 days**, the engine forces a reset, clears it from your weekend deck, and queues it back up for the _next_ standard Thursday cycle.

### 3. Monthly & Quarterly Rolling Schedules

Calculated strictly **30** or **90** days from completion history to keep high-effort maintenance predictable without punishing you for a late finish.

---

## 📊 Custom Data Pipeline (CSV)

The app operates entirely client-side using `localStorage`. To manage your configurations easily, the settings tab offers an instant spreadsheet pipeline.

### CSV Schema Template

```csv
id,name,description,interval,target_day,room,icon_keyword
1,Scrub Toilets,Bleach and wipe down bathrooms,weekly,Thursday,Bathroom,toilet
2,Vacuum Main Floor,Run the heavy upright vacuum on rugs,daily,,Living Room,vacuum
```
