# Reference pack: handoff-2026-12-02

What every page of the prototype looks like, frozen. For each page and state there are two files:

- `<size>-<page>.png`: the screenshot (desktop 1440×900, phone 390×844). Pages are full-length; opened states are the viewport.
- `<size>-<page>.json`: every visible element with text or a control: tag, class, text, position (x, y from page top), size, font (size/line-height weight), colour, background, border, radius, padding. These are computed styles, so they are the final values after every CSS override.

Compare your build against these, page by page. Regenerate with `node tools/reference.mjs` from the repo root.

| Desktop | Phone |
| --- | --- |
| ask-north, dashboard, your-day (calendar, the default), your-day-list, your-day-meeting-open, work, company-health, company-health-date-open, arr-movement, arr-movement-filter-open, agents, agents-org-chart | ask-north, dashboard, your-day, your-day-meeting-open, work, menu-open |

Company Health, ARR movement and Agents on the phone are reached from the menu (see `phone-menu-open.png`).
