# AI Context - My Weekly Dashboard

**Project:** My Weekly Dashboard
**For:** Personal Task Management
**Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, DnD Kit, Recharts, Web Speech API
**Created:** October 21, 2025

---

## 📋 Project Overview

This is a **personal weekly dashboard** application for managing tasks across three time periods:

- **Previous Week** - Review completed/incomplete tasks
- **This Week** - Active task management
- **Next Week** - Planning ahead

### Key Features

1. ✅ **Task Management** - Create, edit, delete, complete tasks with drag-and-drop reordering
2. 🎤 **Voice Input** - Voice-to-text for adding tasks and voice commands
3. 📊 **Analytics** - Charts (Pie, Bar, Donut) for task completion and category breakdown
4. 🔔 **Notifications** - Browser notifications for approaching/overdue deadlines
5. 🎯 **Priority System** - Visual priority (red gradient) for top 3 tasks
6. 📝 **Subtasks** - Nested subtasks with progress tracking
7. 🎨 **Categories** - Work, Personal, Urgent task classification
8. 🔍 **Search & Filter** - Per-week filtering and search
9. 🎬 **Cinematic Mode** - Motivational quotes when all tasks completed
10. 📅 **Deadlines** - Date tracking with overdue warnings

---

## 🗂️ Project Structure

```
my-weekly-dashboard/
├── src/
│   └── app/
│       ├── page.tsx           # Main dashboard (LoginPage + Dashboard components)
│       ├── login/
│       │   └── page.tsx       # Login page
│       ├── layout.tsx         # Root layout
│       └── globals.css        # Global styles
├── public/                    # Static assets
├── package.json              # Dependencies
├── next.config.ts            # Next.js config
├── tsconfig.json             # TypeScript config
├── tailwind.config.js        # Tailwind config
└── eslint.config.mjs         # ESLint config
```

---

## 🔑 Important Components & Logic

### Main Components (in `src/app/page.tsx`)

1. **LoginPage**
   - Simple auth (Username: "Shalin", Password: "1234")
   - Redirects to Dashboard on success

2. **Dashboard**
   - Main app component
   - State management for all tasks, notes, filters, voice recording
   - Three task lists: `previousWeekTasks`, `tasks` (this week), `nextWeekTasks`

3. **SortableTaskItem**
   - Individual task component with drag-and-drop
   - Edit mode, subtask management, deadline display
   - Priority coloring (red gradient for top 3)

### Key State Variables

```typescript
// Task lists
previousWeekTasks: Array<{ text, completed, category, deadline?, subtasks? }>
tasks: Array<{ text, completed, category, deadline?, subtasks? }>  // This week
nextWeekTasks: Array<{ text, completed, category, deadline?, subtasks? }>

// Notes
notes: Array<{ text, category }>

// Voice recognition
isRecordingThisWeek: boolean
isRecordingNextWeek: boolean
isRecordingNote: boolean
isCommandMode: boolean

// Filters per week
previousWeekFilter, thisWeekFilter, nextWeekFilter: "All" | "Completed" | "Pending" | "Work" | "Personal" | "Urgent"
```

### Voice Commands

- "mark all urgent tasks complete"
- "show only work tasks"
- "add a task [task text]"
- "clear completed tasks"

---

## 🎨 Styling & Design

- **Dark Theme**: Black background (`bg-black`), gray cards (`bg-gray-800`, `bg-gray-900`)
- **Color Coding**:
  - Work: Blue (`#3b82f6`)
  - Personal: Yellow (`#eab308`)
  - Urgent: Red (`#ef4444`)
  - Completed: Green (`#10b981`)
- **Priority Visual**: Top 3 tasks have red gradient backgrounds
- **Responsive**: Grid layouts for different screen sizes

---

## 📊 Analytics & Charts

**Using Recharts library:**

1. **Pie Chart** - Completed vs Remaining tasks (all weeks)
2. **Bar Chart** - Stacked tasks per week (completed/incomplete)
3. **Donut Chart** - Category breakdown (Work/Personal/Urgent)

**Circular Progress Bars** - Per-week completion percentage (using `react-circular-progressbar`)

---

## 🎤 Voice Recognition

Uses Web Speech API (`SpeechRecognition`):

- Voice input for task creation
- Voice commands for bulk actions
- Auto-cleanup of filler words ("um", "uh", "like")
- Error handling for permission/network issues

---

## 🔔 Notification System

- **Permission Request** on mount
- **Checks every minute** for:
  - Tasks due within 1 hour → Warning notification
  - Overdue tasks → Urgent notification
- Browser notification API with custom icon/badge

---

## 🚀 Key Technologies

| Tech                           | Purpose                         |
| ------------------------------ | ------------------------------- |
| **Next.js 15**                 | React framework with App Router |
| **React 19**                   | UI library                      |
| **TypeScript**                 | Type safety                     |
| **Tailwind CSS**               | Styling                         |
| **@dnd-kit**                   | Drag-and-drop functionality     |
| **Recharts**                   | Charts (Pie, Bar, Donut)        |
| **react-circular-progressbar** | Circular progress indicators    |
| **Web Speech API**             | Voice recognition               |
| **Notification API**           | Browser notifications           |

---

## 📝 Common Development Tasks

### Adding a New Feature

1. **New Task Property?** → Update type in `page.tsx` task arrays
2. **New Chart?** → Add to Graphs section with Recharts component
3. **New Voice Command?** → Add to `processVoiceCommand()` function

### Modifying Styles

- Global styles: `globals.css`
- Component styles: Inline Tailwind classes in `page.tsx`
- Theme colors: See "Styling & Design" section above

### Data Persistence (Future Enhancement)

- Currently: All in-memory (lost on refresh)
- Recommended: Add localStorage or database (Supabase/Firebase)

---

## 🐛 Known Issues & Considerations

1. **No Data Persistence** - Tasks reset on page reload
2. **Hardcoded Login** - Not production-ready auth
3. **Speech Recognition** - Chrome/Edge only (not Safari)
4. **Single User** - No multi-user support

---

## 🎯 Best Practices for AI Assistants

### When Creating Components

- Follow existing component structure (functional components with hooks)
- Use TypeScript types for all props
- Apply consistent Tailwind classes (dark theme)

### When Adding Features

- Maintain state structure consistency
- Add error handling for voice/notification features
- Keep UI responsive (mobile-first)

### When Refactoring

- Preserve existing state management patterns
- Don't break drag-and-drop functionality
- Test voice commands after changes

---

## 📚 Useful File Locations

| What              | Where                    |
| ----------------- | ------------------------ |
| Main app logic    | `src/app/page.tsx`       |
| Login page        | `src/app/login/page.tsx` |
| Global styles     | `src/app/globals.css`    |
| App layout        | `src/app/layout.tsx`     |
| Dependencies      | `package.json`           |
| TypeScript config | `tsconfig.json`          |
| Next.js config    | `next.config.ts`         |

---

## 💡 Quick Reference for Common Changes

**Add new task category:**

```typescript
// Update category dropdown in Dashboard component
<option value="NewCategory">New Category</option>

// Update donut chart colors
const donutChartData = [
  ...
  { name: 'NewCategory', value: ..., color: '#hexcode' }
];
```

**Add new voice command:**

```typescript
// In processVoiceCommand() function
else if (command.includes('your command text')) {
  // Your logic here
  showFeedback('✅ Success message');
}
```

**Modify priority colors:**

```typescript
// In SortableTaskItem > getPriorityClasses()
if (index === 0) return "bg-yourcolor text-white";
```

---

**Last Updated:** October 21, 2025  
**Version:** 1.0
