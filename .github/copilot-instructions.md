# GitHub Copilot Instructions - My Weekly Dashboard

**Project:** My Weekly Dashboard
**For:** Personal Task Management
**Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, DnD Kit, Recharts, Web Speech API

---

## 🎯 Project Description

This is a **weekly task management dashboard** with voice commands, analytics, and progress tracking. Users can manage tasks across three time periods (Previous Week, This Week, Next Week) with drag-and-drop, voice input, deadline tracking, and visual analytics.

---

## 🏗️ Architecture & Structure

### Tech Stack

- **Framework:** Next.js 15 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Dark Theme)
- **Drag-and-Drop:** @dnd-kit/core, @dnd-kit/sortable
- **Charts:** Recharts (Pie, Bar, Donut charts)
- **Voice:** Web Speech API (SpeechRecognition)
- **Notifications:** Browser Notification API

### File Structure

```
src/app/
├── page.tsx              # Main dashboard (LoginPage + Dashboard)
├── login/page.tsx        # Login page
├── layout.tsx            # Root layout
└── globals.css           # Global styles
```

### Key Components

1. **LoginPage** - Authentication (hardcoded: Shalin/1234)
2. **Dashboard** - Main app with task lists, charts, voice commands
3. **SortableTaskItem** - Individual task with edit/delete/complete

---

## 📝 Coding Standards

### TypeScript

- **Always use TypeScript** - No `.js` or `.jsx` files
- **Explicit types** for all function parameters and return values
- **Interface over type** for object shapes when possible
- **Avoid `any`** - Use proper typing or `unknown`

### React

- **Functional components** with hooks (no class components)
- **useState** for local state
- **useEffect** for side effects (notifications, speech API)
- **Avoid inline functions** in JSX when possible (performance)
- **Key props** required for all mapped elements

### Tailwind CSS

- **Dark theme** - Use `bg-black`, `bg-gray-800`, `bg-gray-900`, `text-white`
- **Color scheme**:
  - Blue (`bg-blue-600`) - Primary actions, Work category
  - Green (`bg-green-600`) - Completed tasks
  - Red (`bg-red-600`) - Delete, Urgent category
  - Yellow (`bg-yellow-500`) - Personal category
  - Purple (`bg-purple-600`) - Voice features
- **Responsive** - Use `grid-cols-1 md:grid-cols-3` patterns
- **Spacing** - Consistent `gap-4`, `gap-6`, `p-4`, `p-6`

### State Management

- **Current pattern:** React useState hooks in Dashboard component
- **Task structure:**
  ```typescript
  {
    text: string;
    completed: boolean;
    category: 'Work' | 'Personal' | 'Urgent';
    deadline?: string;  // ISO date string
    subtasks?: { text: string; completed: boolean }[];
  }
  ```
- **Maintain consistency** - Don't change state structure without updating all usages

---

## 🎨 UI/UX Guidelines

### Visual Hierarchy

1. **Priority coloring** - Top 3 tasks have red gradient backgrounds
2. **Overdue tasks** - Bold red border + warning icon
3. **Completed tasks** - Line-through text, moved to bottom
4. **Progress bars** - Circular progress for each week

### Interactions

- **Drag-and-drop** - Tasks can be reordered within/across weeks
- **Edit mode** - Click "Edit" → inline editing → Save/Cancel
- **Voice input** - Microphone button → auto-add on stop
- **Keyboard shortcuts** - Ctrl+Enter to add task

### Accessibility

- **Contrast** - White text on dark backgrounds
- **Focus states** - `focus:ring-2 focus:ring-blue-500`
- **ARIA labels** - Add to interactive elements
- **Keyboard navigation** - All actions accessible via keyboard

---

## 🎤 Voice Features

### Voice Input (Tasks/Notes)

- Uses Web Speech API (`SpeechRecognition`)
- Auto-cleanup of filler words ("um", "uh", "like", etc.)
- Visual feedback during recording (pulsing red dot)
- Auto-add on stop, cancel option available

### Voice Commands

Process in `processVoiceCommand()` function:

- "mark all urgent tasks complete"
- "show only work tasks"
- "add a task [description]"
- "clear completed tasks"

**When adding new commands:**

```typescript
else if (command.includes('your keyword')) {
  // Action logic
  showFeedback('✅ Feedback message');
  stopCommandMode();
}
```

---

## 📊 Charts & Analytics

### Current Charts (Recharts)

1. **Pie Chart** - Task completion status (completed vs remaining)
2. **Bar Chart** - Stacked tasks per week
3. **Donut Chart** - Category breakdown (Work/Personal/Urgent)

### Chart Styling

- Dark theme: `backgroundColor: '#1f2937'`
- Border: `border: '1px solid #374151'`
- Text color: `color: '#fff'`
- Grid: `stroke="#374151"`

**When adding new charts:**

- Use ResponsiveContainer
- Match existing color scheme
- Add tooltips with dark styling
- Include legend with clear labels

---

## 🔔 Notifications

### Browser Notifications

- **Permission:** Requested on mount
- **Check interval:** Every 60 seconds
- **Triggers:**
  - 1 hour before deadline → Warning
  - Past deadline → Urgent (requireInteraction: true)

**When modifying:**

- Always check `Notification.permission`
- Use try-catch for edge cases
- Provide fallback UI if not supported

---

## 🚀 Common Tasks for AI Assistants

### Adding a New Feature

1. **Check existing patterns** - Look at similar features first
2. **Update state** - Add to Dashboard component state
3. **Create UI** - Match dark theme, responsive design
4. **Add types** - TypeScript interfaces/types
5. **Test voice** - If voice-related, test speech API
6. **Update AI_CONTEXT.md** - Document new feature

### Refactoring Code

1. **Extract components** - If component > 200 lines, consider splitting
2. **Type safety** - Remove any `any` types
3. **Performance** - Use `useCallback`/`useMemo` for expensive operations
4. **Maintain state structure** - Don't break existing data flow

### Bug Fixes

1. **Check browser console** - Look for errors
2. **Speech API errors** - Often permission or network issues
3. **Drag-and-drop issues** - Verify unique IDs
4. **Notification issues** - Check permission state

---

## 🛠️ Development Workflow

### Before Coding

- Check `AI_CONTEXT.md` for project details
- Review existing component structure
- Identify state dependencies

### While Coding

- Follow TypeScript strict mode
- Use Tailwind utility classes (no custom CSS unless necessary)
- Test voice features in Chrome/Edge (not Safari)
- Maintain responsive design

### After Coding

- Check TypeScript errors (`npm run build`)
- Test dark theme consistency
- Verify drag-and-drop still works
- Test on mobile viewport

---

## 📚 Key Files Reference

| File                     | Purpose                      |
| ------------------------ | ---------------------------- |
| `src/app/page.tsx`       | Main app logic (2200+ lines) |
| `src/app/login/page.tsx` | Login page                   |
| `src/app/globals.css`    | Global styles, animations    |
| `AI_CONTEXT.md`          | Full project documentation   |
| `package.json`           | Dependencies                 |

---

## ⚠️ Important Constraints

### Don't Break

- Drag-and-drop functionality (DnD Kit)
- Voice recognition error handling
- Task state management (previousWeek/thisWeek/nextWeek)
- Dark theme consistency

### Future Considerations

- **No data persistence** - Tasks lost on refresh (add localStorage/DB later)
- **Single user** - No multi-user support
- **Browser compatibility** - Speech API Chrome/Edge only

---

## 💡 Quick Code Snippets

### Adding a New Task Property

```typescript
// 1. Update task type
type Task = {
  text: string;
  completed: boolean;
  category: string;
  deadline?: string;
  subtasks?: { text: string; completed: boolean }[];
  newProperty?: YourType;  // Add here
};

// 2. Update initial state
const [tasks, setTasks] = useState<Task[]>([
  { text: "...", completed: false, category: "Work", newProperty: ... }
]);

// 3. Update UI to display/edit new property
```

### Adding a Voice Command

```typescript
// In processVoiceCommand() function
else if (command.includes('new command keyword')) {
  // Your logic
  const result = performAction();
  showFeedback(`✅ ${result} completed!`);
  stopCommandMode();
}
```

### Adding a Chart

```typescript
// In Graphs section
<div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
  <h3 className="text-lg font-semibold text-white mb-3 text-center">Chart Title</h3>
  <ResponsiveContainer width="100%" height={200}>
    <YourChartType data={yourData}>
      {/* Chart config */}
    </YourChartType>
  </ResponsiveContainer>
</div>
```

---

## 🎯 When in Doubt

1. **Check `AI_CONTEXT.md`** - Full project details
2. **Follow existing patterns** - Look at similar components
3. **Maintain dark theme** - All new UI should match
4. **Ask before major changes** - Especially to state management

---

**Version:** 1.0
**Last Updated:** October 21, 2025
