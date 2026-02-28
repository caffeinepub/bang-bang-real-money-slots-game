# Specification

## Summary
**Goal:** Build FamilyHub, a full-featured family organization app with a warm visual theme, covering family profiles, chores, calendar, mood tracking, meal voting, and a shared shopping list.

**Planned changes:**
- Apply a warm visual theme with orange/green/creamy-white palette, rounded cards, friendly typography, and a bottom navigation bar with icons for each section
- Family profiles: create a family group with a name; add members with name, avatar emoji/color, and role (Parent/Child); persist in backend
- Chores module: create chores with title, assignee, due date, and completion status; list grouped by member; mark complete/incomplete
- Calendar module: add events with title, date, time, and optional member assignment; monthly or weekly view; delete events
- Mood tracking module: each member logs a daily mood (Happy, Sad, Tired, Excited, Calm); summary view shows all members' moods for today
- Meal voting module: suggest meals for a given day; members vote (thumbs up/down) once per suggestion; highlight top-voted meal
- Shopping list module: add items with name and optional quantity; check off as purchased; remove items; shared across all members
- Display the hero banner image at the top of the home/dashboard screen, loaded from `frontend/public/assets/generated/`
- All backend logic in a single Motoko actor (`backend/main.mo`)

**User-visible outcome:** Users can manage their family in one app — set up profiles, assign and track chores, view a shared calendar, log daily moods, vote on meals, and maintain a shared shopping list, all with a warm and cohesive UI.
