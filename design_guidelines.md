# Bible Study Club Website - Design Guidelines

## Design Approach
**Selected Approach:** Design System with Community Platform References

Drawing inspiration from modern community platforms (Slack, Notion, Linear) while maintaining warmth and accessibility appropriate for a faith community. The design balances professional organization with welcoming spirituality.

**Core Principles:**
- Organized clarity for multiple content types
- Warm, approachable aesthetic for community engagement
- Efficient navigation between sections
- Clear visual hierarchy for posts, requests, and announcements

## Typography

**Font Families:**
- Primary: Inter (Google Fonts) - Clean, highly legible for body text and UI
- Accent: Crimson Pro (Google Fonts) - Elegant serif for headings and devotional content

**Type Scale:**
- Page Titles: text-4xl font-semibold (Crimson Pro)
- Section Headers: text-2xl font-semibold (Crimson Pro)
- Card Titles: text-lg font-semibold (Inter)
- Body Text: text-base font-normal (Inter)
- Meta Information: text-sm text-gray-600
- Labels/Badges: text-xs font-medium uppercase tracking-wide

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, and 12
- Tight spacing: p-2, gap-2 (badges, inline elements)
- Standard spacing: p-4, gap-4 (card padding, form fields)
- Section spacing: p-6, gap-6 (between card sections)
- Large spacing: p-8, gap-8 (page sections, main containers)
- Extra-large: p-12, gap-12 (major section breaks)

**Grid Structure:**
- Main layout: Sidebar navigation (w-64) + Main content area (flex-1)
- Content max-width: max-w-6xl mx-auto
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- List items: Single column with natural spacing

## Component Library

### Navigation
**Sidebar Navigation:**
- Fixed left sidebar with logo/club name at top
- Icon + label navigation items
- Active state: Subtle background with accent border-l-4
- Sections: Dashboard, Announcements, Devotions, Prayer Requests, Lessons, Profile
- Bottom: User profile card with avatar and sign out

**Top Bar:**
- Search functionality (w-96 max-w-full)
- Notification bell icon with badge
- User avatar dropdown
- Breadcrumb navigation for deeper pages

### Content Cards
**Announcement Card:**
- Full-width card with border-l-4 accent
- Author avatar and name (text-sm)
- Timestamp (text-xs)
- Title (text-lg font-semibold)
- Content preview with "Read more" expansion
- Attachment count badge if applicable

**Devotion Card:**
- Elevated card with subtle shadow
- Featured Bible verse in italics (Crimson Pro, text-lg)
- Verse reference badge
- Author and date
- Reflection content
- Engagement: Like/save icons

**Prayer Request Card:**
- Card with status indicator (border accent)
- Request title and description
- Submitted by and date
- Status badge: "Active" or "Answered" with checkmark
- "Mark as Answered" button for admins
- Comment count and "Pray for this" action

**Lesson/Attachment Card:**
- Grid card with file type icon
- Lesson title and date
- File count badge
- Preview thumbnail if applicable
- Download button
- Tags for categorization

### Forms
**Standard Form Elements:**
- Label: text-sm font-medium mb-2
- Input/Textarea: border rounded-lg p-3 focus:ring-2 focus:ring-offset-2
- Helper text: text-xs text-gray-500 mt-1
- Error state: border-red-500 with text-red-600 message
- File upload: Dashed border dropzone with drag-and-drop

**Post Creation Form:**
- Full-width textarea for content (min-h-32)
- Rich text toolbar (bold, italic, lists, verse formatting)
- File attachment area with upload progress
- Category/tag selector
- Submit and Save Draft buttons

### Data Displays
**Feed Layout:**
- Chronological stream with infinite scroll
- Filter tabs at top (All, Recent, By Category)
- Load more pagination
- Empty state with gentle encouragement message

**Statistics Dashboard:**
- Grid of stat cards (2x2 on desktop)
- Large number with label
- Icon representation
- Subtle trend indicator if applicable
- Cards: Total Announcements, Active Prayers, Devotions Shared, Lessons Available

**Prayer Request Board:**
- Kanban-style columns: "Active Requests" and "Answered Prayers"
- Drag-and-drop between columns
- Filter by date range and category
- Quick add button floating bottom-right

### Overlays
**Modal Dialogs:**
- Centered overlay with backdrop blur
- Max-width: max-w-2xl
- Header with title and close button
- Content area with scroll if needed
- Footer with action buttons (right-aligned)

**Toast Notifications:**
- Fixed top-right position
- Slide-in animation
- Icon, message, and close button
- Auto-dismiss after 5 seconds
- Color-coded by type (success, info, warning, error)

## Special Features

**Bible Verse Display:**
- Blockquote styling with border-l-4
- Verse text in Crimson Pro italic
- Reference in small caps below
- Subtle background treatment

**Answer Testimony Section:**
- Appears when prayer marked as answered
- Green accent with celebration icon
- Textarea for thanksgiving/testimony
- Date answered badge
- Share testimony toggle

**User Avatars:**
- Circular with colored background for initials if no image
- Size variants: sm (h-8 w-8), md (h-10 w-10), lg (h-16 w-16)
- Online status dot for active users

## Images

**Logo/Header:**
- Club logo or icon in sidebar top (h-12)
- Can include simple cross, Bible, or custom club symbol

**User Profile Images:**
- Avatars throughout interface
- Default: Colored circles with initials

**Lesson Attachments:**
- File type icons for PDFs, documents, images
- Thumbnail previews for image attachments
- Use Heroicons for consistent iconography

**Empty States:**
- Gentle illustrations for "No announcements yet," "No active prayers"
- Simple line art, non-distracting

**No hero image needed** - This is a web application, not a landing page. Focus on functional dashboard layout.