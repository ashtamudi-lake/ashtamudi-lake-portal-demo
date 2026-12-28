# Ashtamudi Lake Portal UI and mobile redesign

## What the demo showed

I reviewed the homepage at 1440 × 844 and 390 × 844 in a browser, switched the phone layout to Malayalam and back, and opened registration in English. The map, tracking and staff recommendations also draw on the existing React layouts. Physical device testing remains part of implementation.

- Desktop has a strong local identity, but ten links compete for attention. The pale overlay softens the shoreline and three identical white panels give every action equal weight.
- At 390 px the portal title wraps to three lines. The sticky header occupies roughly 220 px of 844 px. In Malayalam the final map action is partly below the fold. Service panels cover most of the water.
- The English registration page has about 2,077 px of main content at this width. The map and submission button come after the complaint, upload and personal details. Some hints and validation messages are hardcoded in English.
- The wetland map has a fixed 520 px height. The admin queue and map list have separate scrolling regions, which can make moving between a list and details awkward on phones.

## 1. Start with the homepage and shared navigation

Keep AWMU identification, the bilingual switch, the actual lake photographs and their attribution. Preserve the current routes, demo reset, data and grievance rules. Use the existing React, Tailwind and Leaflet stack.

**Phone layout, top to bottom**

1. Put the official affiliation in a slim strip that scrolls away. Keep only the logo, compact portal name, language switch and menu sticky. Target 72–88 px. Put the full agency name and tap-to-call control room number in the menu and footer.
2. Frame a clear stretch of water and shoreline in a shallow landscape crop. Use one headline and one sentence. Place text on a solid background if it would hide the lake or lose contrast.
3. Below the photo, use a full-width deep green Register Complaint button, an outlined Track Complaint button and a labeled View on Map link with an icon. Let labels wrap. Keep all three visible at 390 × 844 in both languages at default text size.
4. Show dated updates, a short lake introduction and the monitoring figures. Use dividers and whitespace to separate content. Keep the demo controls distinct from public links.

**Desktop layout**

Group the ten links under Home, About AWMU, Wetland Map, Updates & Reports and Citizen Services. Keep employee access separate. Give the lake an uninterrupted panorama with left-aligned copy and a localized gradient. Align the three actions in one row below it. Keep About and Latest Updates side by side.

**Visual system**

Use forest green for actions, deep teal for headings, warm off-white for the canvas and restrained gold accents. Keep Source Sans 3 and Noto Sans Malayalam. Start with 16 px body and field text, 28–32 px phone headings and 44–52 px desktop headings. Allow additional Malayalam line height. Use 16 px phone gutters, an 8 px spacing scale and consistent focus, error and disabled states. Create responsive image sizes for the current 1.3 MB hero.

**First review** Compare English and Malayalam previews at 390 and 1440 px before extending the design. Check that every original link is reachable by touch and keyboard.

## 2. Make reporting and tracking easier on phones

- Organize registration into three steps covering issue and evidence, location, then contact and review. Keep entered values, attachments and pin when moving back. Show progress, validate each step, focus the first error and submit only on final confirmation.
- Keep the desktop location panel alongside the form where space allows. Use the same field components and rules on both layouts.
- Make photo selection, preview and removal easy by touch. Localize field hints, privacy text, upload feedback and errors in the existing translation module.
- Put the tracking number, Copy and Track actions first on confirmation. On tracking results show the current status and latest update above the timeline and location. Preserve citizen privacy.

## 3. Adapt maps and staff tools

- On phones offer Map and List views with shared filters and selection. Size the map to the available viewport and let users expand a selected report. Ensure users can scroll past the embedded registration map. Retain side-by-side desktop views.
- Show the staff queue first on phones. Open a selected case in a dedicated detail view with a back action that restores filters and scroll position. Keep assignment, inspection and report review actions accessible.
- Adapt wide information tables to labeled rows on phones where practical. Keep genuine comparison tables scrollable within their own region.

## 4. Verify before the demo

- Check 320, 360, 390, 430, 768, 1024 and 1440 px in English and Malayalam. Check a real Android phone and iPhone if available, including the keyboard and photo picker.
- Require no page-wide horizontal scrolling, clipped labels or hidden focused fields. Aim for 44 × 44 px tap targets, 4.5 to 1 contrast for normal text, visible keyboard focus and usable layouts at 200% zoom.
- Test the complete demo with sample data from registration through tracking, assignment, inspection, action-taken report and closure. Check denied location access, failed lookup, missing map tiles and invalid fields. Verify public views omit contact details.
- Run npm test and npm run build. Compare before and after screenshots and check the photo load on a throttled connection.
