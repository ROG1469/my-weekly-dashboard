"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

// Sortable Task Item Component
function SortableTaskItem({
  task,
  index,
  onToggleComplete,
  idPrefix = "task",
  isEditing = false,
  editingText = "",
  onEditingTextChange = () => {},
  onEdit = () => {},
  onSave = () => {},
  onCancel = () => {},
  onUpdateSubtasks = () => {},
  onDelete = () => {},
}: {
  task: {
    text: string;
    completed: boolean;
    category?: string;
    deadline?: string;
    subtasks?: { text: string; completed: boolean }[];
  };
  index: number;
  onToggleComplete: (index: number) => void;
  idPrefix?: string;
  isEditing?: boolean;
  editingText?: string;
  onEditingTextChange?: (text: string) => void;
  onEdit?: (index: number) => void;
  onSave?: (index: number) => void;
  onCancel?: () => void;
  onUpdateSubtasks?: (index: number, subtasks: { text: string; completed: boolean }[]) => void;
  onDelete?: (index: number) => void;
}) {
  const [showSubtasks, setShowSubtasks] = React.useState(false);
  const [newSubtaskText, setNewSubtaskText] = React.useState("");

  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: `${idPrefix}-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Check if task is overdue
  const isOverdue = task.deadline && !task.completed && new Date(task.deadline) < new Date();

  // Calculate subtask completion percentage
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((st) => st.completed).length;
  const totalSubtasks = subtasks.length;
  const subtaskProgress =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const handleAddSubtask = () => {
    if (newSubtaskText.trim() !== "") {
      const updatedSubtasks = [...subtasks, { text: newSubtaskText, completed: false }];
      onUpdateSubtasks(index, updatedSubtasks);
      setNewSubtaskText("");
    }
  };

  const handleToggleSubtask = (subtaskIndex: number) => {
    const updatedSubtasks = [...subtasks];
    updatedSubtasks[subtaskIndex].completed = !updatedSubtasks[subtaskIndex].completed;
    onUpdateSubtasks(index, updatedSubtasks);
  };

  // Determine priority background color
  const getPriorityClasses = () => {
    if (isOverdue) return "bg-red-900 text-white border-2 border-red-600"; // Overdue tasks
    if (index === 0) return "bg-red-700 text-white"; // Dark red for first task
    if (index === 1) return "bg-red-500 text-white"; // Medium red for second task
    if (index === 2) return "bg-red-300 text-gray-800"; // Light red for third task
    return "bg-gray-50 text-gray-800"; // Default for other tasks
  };

  return (
    <li ref={setNodeRef} style={style} className={`rounded ${getPriorityClasses()}`}>
      <div className="flex items-center justify-between p-2">
        {isEditing ? (
          <>
            <input
              type="text"
              value={editingText}
              onChange={(e) => onEditingTextChange(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  onSave(index);
                } else if (e.key === "Escape") {
                  onCancel();
                }
              }}
              className="flex-1 px-2 py-1 rounded border border-gray-300 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm mr-2"
              autoFocus
            />
            <div className="flex gap-2">
              <button
                onClick={() => onSave(index)}
                className="px-3 py-1 rounded text-xs font-medium transition-colors duration-200 bg-blue-600 text-white hover:bg-blue-700 shadow-md"
              >
                Save
              </button>
              <button
                onClick={onCancel}
                className="px-3 py-1 rounded text-xs font-medium transition-colors duration-200 bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 shadow-md"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-start flex-1" {...attributes} {...listeners}>
              <span className="mr-2">•</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={task.completed ? "line-through opacity-60" : ""}>
                    {task.text}
                  </span>
                  {totalSubtasks > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500 text-white">
                      {completedSubtasks}/{totalSubtasks} ({subtaskProgress}%)
                    </span>
                  )}
                </div>
                {task.deadline && (
                  <div className={`text-xs mt-1 ${isOverdue ? "font-bold" : "opacity-70"}`}>
                    📅 Due: {new Date(task.deadline).toLocaleDateString()}
                    {isOverdue && <span className="ml-2">⚠️ OVERDUE</span>}
                  </div>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              {totalSubtasks > 0 && (
                <button
                  onClick={() => setShowSubtasks(!showSubtasks)}
                  className="px-2 py-1 rounded text-xs font-medium transition-colors duration-200 bg-purple-600 text-white hover:bg-purple-700 shadow-md"
                >
                  {showSubtasks ? "▼" : "▶"} Sub
                </button>
              )}
              <button
                onClick={() => onEdit(index)}
                className="px-3 py-1 rounded text-xs font-medium transition-colors duration-200 bg-blue-600 text-white hover:bg-blue-700 shadow-md"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(index)}
                className="px-3 py-1 rounded text-xs font-medium transition-colors duration-200 bg-red-600 text-white hover:bg-red-700 shadow-md"
              >
                Delete
              </button>
              <button
                onClick={() => onToggleComplete(index)}
                className={`px-3 py-1 rounded text-xs font-medium transition-colors duration-200 shadow-md ${
                  task.completed
                    ? "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                    : "bg-green-600 text-white hover:bg-green-700"
                }`}
              >
                {task.completed ? "Undo" : "Complete"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Subtasks Section */}
      {showSubtasks && (
        <div className="px-4 py-2 border-t border-gray-400">
          <div className="space-y-1 mb-2">
            {subtasks.map((subtask, stIndex) => (
              <div key={stIndex} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={subtask.completed}
                  onChange={() => handleToggleSubtask(stIndex)}
                  className="rounded"
                />
                <span className={subtask.completed ? "line-through opacity-60" : ""}>
                  {subtask.text}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  handleAddSubtask();
                }
              }}
              placeholder="Add subtask..."
              className="flex-1 px-2 py-1 text-sm rounded border border-gray-400 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleAddSubtask}
              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

// LoginPage Component
function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleLogin = () => {
    if (username === "Shalin" && password === "1234") {
      // Successful login
      setError("");
      onLogin();
    } else {
      // Failed login - show error
      setError("Invalid username or password");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-3xl font-semibold text-gray-800 text-center mb-6">Login</h1>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin();
          }}
          className="space-y-4"
        >
          {/* Username Input */}
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Password Input */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors duration-200 mt-6"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

// Dashboard Component
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [previousWeekTasks, setPreviousWeekTasks] = useState<
    {
      text: string;
      completed: boolean;
      category: string;
      deadline?: string;
      subtasks?: { text: string; completed: boolean }[];
    }[]
  >([
    { text: "Task 1", completed: false, category: "Work", subtasks: [] },
    { text: "Task 2", completed: false, category: "Personal", subtasks: [] },
    { text: "Task 3", completed: false, category: "Urgent", subtasks: [] },
  ]);
  const [editingPreviousWeekIndex, setEditingPreviousWeekIndex] = useState<number | null>(null);
  const [editingPreviousWeekText, setEditingPreviousWeekText] = useState<string>("");
  const [previousWeekFilter, setPreviousWeekFilter] = useState<string>("All");
  const [previousWeekSearch, setPreviousWeekSearch] = useState<string>("");

  const [tasks, setTasks] = useState<
    {
      text: string;
      completed: boolean;
      category: string;
      deadline?: string;
      subtasks?: { text: string; completed: boolean }[];
    }[]
  >([
    { text: "Task 1", completed: false, category: "Work", subtasks: [] },
    { text: "Task 2", completed: false, category: "Personal", subtasks: [] },
    { text: "Task 3", completed: false, category: "Urgent", subtasks: [] },
  ]);
  const [newTask, setNewTask] = useState<string>("");
  const [newTaskCategory, setNewTaskCategory] = useState<string>("Work");
  const [newTaskDeadline, setNewTaskDeadline] = useState<string>("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingText, setEditingText] = useState<string>("");
  const [thisWeekFilter, setThisWeekFilter] = useState<string>("All");
  const [thisWeekSearch, setThisWeekSearch] = useState<string>("");

  const [nextWeekTasks, setNextWeekTasks] = useState<
    {
      text: string;
      completed: boolean;
      category: string;
      deadline?: string;
      subtasks?: { text: string; completed: boolean }[];
    }[]
  >([
    { text: "Task 1", completed: false, category: "Work", subtasks: [] },
    { text: "Task 2", completed: false, category: "Personal", subtasks: [] },
    { text: "Task 3", completed: false, category: "Urgent", subtasks: [] },
  ]);
  const [newNextWeekTask, setNewNextWeekTask] = useState<string>("");
  const [newNextWeekTaskCategory, setNewNextWeekTaskCategory] = useState<string>("Work");
  const [newNextWeekTaskDeadline, setNewNextWeekTaskDeadline] = useState<string>("");
  const [editingNextWeekIndex, setEditingNextWeekIndex] = useState<number | null>(null);
  const [editingNextWeekText, setEditingNextWeekText] = useState<string>("");
  const [nextWeekFilter, setNextWeekFilter] = useState<string>("All");
  const [nextWeekSearch, setNextWeekSearch] = useState<string>("");

  const [noteText, setNoteText] = useState<string>("");
  const [notes, setNotes] = useState<{ text: string; category: string }[]>([]);
  const [noteCategory, setNoteCategory] = useState<string>("Work");
  const [editingNoteIndex, setEditingNoteIndex] = useState<number | null>(null);
  const [editingNoteText, setEditingNoteText] = useState<string>("");
  const [expandedSubtasks, setExpandedSubtasks] = useState<{ [key: string]: boolean }>({});

  // Voice recognition states
  const [isRecordingThisWeek, setIsRecordingThisWeek] = useState<boolean>(false);
  const [isRecordingNextWeek, setIsRecordingNextWeek] = useState<boolean>(false);
  const [isRecordingNote, setIsRecordingNote] = useState<boolean>(false);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  // Cinematic mode states
  const [showCinematicMode, setShowCinematicMode] = useState<boolean>(false);
  const [cinematicQuote, setCinematicQuote] = useState<string>("");

  // Voice command states
  const [isCommandMode, setIsCommandMode] = useState<boolean>(false);
  const [commandText, setCommandText] = useState<string>("");
  const [commandFeedback, setCommandFeedback] = useState<string>("");
  const [showCommandFeedback, setShowCommandFeedback] = useState<boolean>(false);

  // Initialize Speech Recognition
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";
        recognition.maxAlternatives = 1;
        setRecognitionInstance(recognition);
      }
    }
  }, []);

  // Helper to recreate recognition instance if needed
  const getOrCreateRecognition = () => {
    if (recognitionInstance) {
      return recognitionInstance;
    }

    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = "en-US";
        recognition.maxAlternatives = 1;
        setRecognitionInstance(recognition);
        return recognition;
      }
    }
    return null;
  };

  // Notification permission and deadline checking
  React.useEffect(() => {
    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    // Check for upcoming deadlines every minute
    const interval = setInterval(() => {
      const now = new Date();
      const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);

      const allTasksWithDeadlines = [...previousWeekTasks, ...tasks, ...nextWeekTasks].filter(
        (task) => !task.completed && task.deadline
      );

      allTasksWithDeadlines.forEach((task) => {
        if (task.deadline) {
          const deadlineDate = new Date(task.deadline);

          // Check if deadline is within 1 hour
          if (deadlineDate > now && deadlineDate <= oneHourFromNow) {
            if (Notification.permission === "granted") {
              new Notification("Task Deadline Approaching! ⏰", {
                body: `"${task.text}" is due in less than 1 hour!\nCategory: ${task.category}`,
                icon: "/favicon.ico",
                badge: "/favicon.ico",
                tag: task.text, // Prevents duplicate notifications
              });
            }
          }

          // Check if deadline has passed
          if (deadlineDate < now) {
            if (Notification.permission === "granted") {
              new Notification("Task Overdue! ⚠️", {
                body: `"${task.text}" is now overdue!\nCategory: ${task.category}`,
                icon: "/favicon.ico",
                badge: "/favicon.ico",
                tag: `overdue-${task.text}`,
                requireInteraction: true, // Keeps notification visible
              });
            }
          }
        }
      });
    }, 60000); // Check every minute

    return () => clearInterval(interval);
  }, [previousWeekTasks, tasks, nextWeekTasks]);

  // Voice Recognition Handlers
  const cleanSpeechText = (text: string): string => {
    // Remove filler words and clean up text
    const fillerWords = /\b(um|uh|like|you know|actually|basically|literally)\b/gi;
    return text.replace(fillerWords, "").replace(/\s+/g, " ").trim();
  };

  const startVoiceRecordingThisWeek = () => {
    const recognition = getOrCreateRecognition();
    if (!recognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    setIsRecordingThisWeek(true);
    setNewTask(""); // Clear existing text
    let finalTranscript = "";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      finalTranscript = transcript;
      setNewTask(transcript);
    };

    recognition.onend = () => {
      setIsRecordingThisWeek(false);
      // Auto-add task with the captured text
      if (finalTranscript.trim() !== "") {
        const cleanedText = cleanSpeechText(finalTranscript);
        if (cleanedText) {
          setTasks((prevTasks) => [
            ...prevTasks,
            {
              text: cleanedText,
              completed: false,
              category: newTaskCategory,
              deadline: newTaskDeadline || undefined,
              subtasks: [],
            },
          ]);
          setNewTask("");
          setNewTaskDeadline("");
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsRecordingThisWeek(false);

      // Provide user-friendly error messages
      const errorMessages: { [key: string]: string } = {
        network: "Network error. Please check your internet connection and try again.",
        "not-allowed": "Microphone access denied. Please allow microphone permissions.",
        "no-speech": "No speech detected. Please try again.",
        aborted: "Speech recognition aborted.",
        "audio-capture": "No microphone found. Please connect a microphone.",
        "service-not-allowed": "Speech recognition service not allowed.",
      };

      const message = errorMessages[event.error] || `Speech recognition error: ${event.error}`;

      // Only show alert for critical errors, not for network timeouts during normal operation
      if (event.error !== "network" && event.error !== "no-speech") {
        alert(message);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Failed to start speech recognition:", error);
      setIsRecordingThisWeek(false);
      alert("Failed to start speech recognition. Please try again.");
    }
  };

  const startVoiceRecordingNextWeek = () => {
    const recognition = getOrCreateRecognition();
    if (!recognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    setIsRecordingNextWeek(true);
    setNewNextWeekTask(""); // Clear existing text
    let finalTranscript = "";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      finalTranscript = transcript;
      setNewNextWeekTask(transcript);
    };

    recognition.onend = () => {
      setIsRecordingNextWeek(false);
      // Auto-add task with the captured text
      if (finalTranscript.trim() !== "") {
        const cleanedText = cleanSpeechText(finalTranscript);
        if (cleanedText) {
          setNextWeekTasks((prevTasks) => [
            ...prevTasks,
            {
              text: cleanedText,
              completed: false,
              category: newNextWeekTaskCategory,
              deadline: newNextWeekTaskDeadline || undefined,
              subtasks: [],
            },
          ]);
          setNewNextWeekTask("");
          setNewNextWeekTaskDeadline("");
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsRecordingNextWeek(false);

      // Provide user-friendly error messages
      const errorMessages: { [key: string]: string } = {
        network: "Network error. Please check your internet connection and try again.",
        "not-allowed": "Microphone access denied. Please allow microphone permissions.",
        "no-speech": "No speech detected. Please try again.",
        aborted: "Speech recognition aborted.",
        "audio-capture": "No microphone found. Please connect a microphone.",
        "service-not-allowed": "Speech recognition service not allowed.",
      };

      const message = errorMessages[event.error] || `Speech recognition error: ${event.error}`;

      // Only show alert for critical errors, not for network timeouts during normal operation
      if (event.error !== "network" && event.error !== "no-speech") {
        alert(message);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Failed to start speech recognition:", error);
      setIsRecordingNextWeek(false);
      alert("Failed to start speech recognition. Please try again.");
    }
  };

  const stopVoiceRecording = (week: "this" | "next") => {
    const recognition = getOrCreateRecognition();
    if (recognition) {
      recognition.stop();
    }
    if (week === "this") {
      setIsRecordingThisWeek(false);
    } else {
      setIsRecordingNextWeek(false);
    }
  };

  const cancelVoiceRecording = (week: "this" | "next") => {
    const recognition = getOrCreateRecognition();
    if (recognition) {
      recognition.stop();
    }
    if (week === "this") {
      setIsRecordingThisWeek(false);
      setNewTask("");
    } else {
      setIsRecordingNextWeek(false);
      setNewNextWeekTask("");
    }
  };

  const startVoiceRecordingNote = () => {
    const recognition = getOrCreateRecognition();
    if (!recognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    setIsRecordingNote(true);
    setNoteText(""); // Clear existing text
    let finalTranscript = "";

    recognition.onresult = (event: any) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      finalTranscript = transcript;
      setNoteText(transcript);
    };

    recognition.onend = () => {
      setIsRecordingNote(false);
      // Auto-add note with the captured text
      if (finalTranscript.trim() !== "") {
        const cleanedText = cleanSpeechText(finalTranscript);
        if (cleanedText) {
          setNotes((prevNotes) => [...prevNotes, { text: cleanedText, category: noteCategory }]);
          setNoteText("");
        }
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      setIsRecordingNote(false);

      // Provide user-friendly error messages
      const errorMessages: { [key: string]: string } = {
        network: "Network error. Please check your internet connection and try again.",
        "not-allowed": "Microphone access denied. Please allow microphone permissions.",
        "no-speech": "No speech detected. Please try again.",
        aborted: "Speech recognition aborted.",
        "audio-capture": "No microphone found. Please connect a microphone.",
        "service-not-allowed": "Speech recognition service not allowed.",
      };

      const message = errorMessages[event.error] || `Speech recognition error: ${event.error}`;

      // Only show alert for critical errors
      if (event.error !== "network" && event.error !== "no-speech") {
        alert(message);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Failed to start speech recognition:", error);
      setIsRecordingNote(false);
      alert("Failed to start speech recognition. Please try again.");
    }
  };

  const stopVoiceRecordingNote = () => {
    const recognition = getOrCreateRecognition();
    if (recognition) {
      recognition.stop();
    }
    setIsRecordingNote(false);
  };

  const cancelVoiceRecordingNote = () => {
    const recognition = getOrCreateRecognition();
    if (recognition) {
      recognition.stop();
    }
    setIsRecordingNote(false);
    setNoteText("");
  };

  const handleAddTask = () => {
    if (newTask.trim() !== "") {
      setTasks([
        ...tasks,
        {
          text: newTask,
          completed: false,
          category: newTaskCategory,
          deadline: newTaskDeadline || undefined,
          subtasks: [],
        },
      ]);
      setNewTask("");
      setNewTaskDeadline("");
    }
  };

  const handleAddNextWeekTask = () => {
    if (newNextWeekTask.trim() !== "") {
      setNextWeekTasks([
        ...nextWeekTasks,
        {
          text: newNextWeekTask,
          completed: false,
          category: newNextWeekTaskCategory,
          deadline: newNextWeekTaskDeadline || undefined,
          subtasks: [],
        },
      ]);
      setNewNextWeekTask("");
      setNewNextWeekTaskDeadline("");
    }
  };

  const handleToggleComplete = (index: number) => {
    const updatedTasks = [...tasks];
    updatedTasks[index].completed = !updatedTasks[index].completed;
    // Move completed tasks to bottom
    const incompleteTasks = updatedTasks.filter((t) => !t.completed);
    const completedTasks = updatedTasks.filter((t) => t.completed);
    const finalTasks = [...incompleteTasks, ...completedTasks];
    setTasks(finalTasks);

    // Check if all tasks are now completed
    if (finalTasks.length > 0 && finalTasks.every((t) => t.completed)) {
      setTimeout(() => triggerCinematicMode(), 500);
    }
  };

  const handleEditTask = (index: number) => {
    setEditingIndex(index);
    setEditingText(tasks[index].text);
  };

  const handleSaveEdit = (index: number) => {
    if (editingText.trim() !== "") {
      const updatedTasks = [...tasks];
      updatedTasks[index].text = editingText;
      setTasks(updatedTasks);
    }
    setEditingIndex(null);
    setEditingText("");
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
    setEditingText("");
  };

  const handleEditNextWeekTask = (index: number) => {
    setEditingNextWeekIndex(index);
    setEditingNextWeekText(nextWeekTasks[index].text);
  };

  const handleSaveNextWeekEdit = (index: number) => {
    if (editingNextWeekText.trim() !== "") {
      const updatedTasks = [...nextWeekTasks];
      updatedTasks[index].text = editingNextWeekText;
      setNextWeekTasks(updatedTasks);
    }
    setEditingNextWeekIndex(null);
    setEditingNextWeekText("");
  };

  const handleCancelNextWeekEdit = () => {
    setEditingNextWeekIndex(null);
    setEditingNextWeekText("");
  };

  // Subtask handlers
  const handleUpdateSubtasks = (
    index: number,
    subtasks: { text: string; completed: boolean }[]
  ) => {
    const updatedTasks = [...tasks];
    updatedTasks[index].subtasks = subtasks;
    setTasks(updatedTasks);
  };

  const handleUpdatePreviousWeekSubtasks = (
    index: number,
    subtasks: { text: string; completed: boolean }[]
  ) => {
    const updatedTasks = [...previousWeekTasks];
    updatedTasks[index].subtasks = subtasks;
    setPreviousWeekTasks(updatedTasks);
  };

  const handleUpdateNextWeekSubtasks = (
    index: number,
    subtasks: { text: string; completed: boolean }[]
  ) => {
    const updatedTasks = [...nextWeekTasks];
    updatedTasks[index].subtasks = subtasks;
    setNextWeekTasks(updatedTasks);
  };

  const handleToggleNextWeekComplete = (index: number) => {
    const updatedTasks = [...nextWeekTasks];
    updatedTasks[index].completed = !updatedTasks[index].completed;
    // Move completed tasks to bottom
    const incompleteTasks = updatedTasks.filter((t) => !t.completed);
    const completedTasks = updatedTasks.filter((t) => t.completed);
    setNextWeekTasks([...incompleteTasks, ...completedTasks]);
  };

  const handleAddNote = () => {
    if (noteText.trim() !== "") {
      setNotes([...notes, { text: noteText, category: noteCategory }]);
      setNoteText("");
    }
  };

  const handleEditNote = (index: number) => {
    setEditingNoteIndex(index);
    setEditingNoteText(notes[index].text);
  };

  const handleSaveNoteEdit = (index: number) => {
    if (editingNoteText.trim() !== "") {
      const updatedNotes = [...notes];
      updatedNotes[index].text = editingNoteText;
      setNotes(updatedNotes);
    }
    setEditingNoteIndex(null);
    setEditingNoteText("");
  };

  const handleCancelNoteEdit = () => {
    setEditingNoteIndex(null);
    setEditingNoteText("");
  };

  const handleEditPreviousWeekTask = (index: number) => {
    setEditingPreviousWeekIndex(index);
    setEditingPreviousWeekText(previousWeekTasks[index].text);
  };

  const handleSavePreviousWeekEdit = (index: number) => {
    if (editingPreviousWeekText.trim() !== "") {
      const updatedTasks = [...previousWeekTasks];
      updatedTasks[index].text = editingPreviousWeekText;
      setPreviousWeekTasks(updatedTasks);
    }
    setEditingPreviousWeekIndex(null);
    setEditingPreviousWeekText("");
  };

  const handleCancelPreviousWeekEdit = () => {
    setEditingPreviousWeekIndex(null);
    setEditingPreviousWeekText("");
  };

  const handleTogglePreviousWeekComplete = (index: number) => {
    const updatedTasks = [...previousWeekTasks];
    updatedTasks[index].completed = !updatedTasks[index].completed;
    // Move completed tasks to bottom
    const incompleteTasks = updatedTasks.filter((t) => !t.completed);
    const completedTasks = updatedTasks.filter((t) => t.completed);
    setPreviousWeekTasks([...incompleteTasks, ...completedTasks]);
  };

  // Delete handlers
  const handleDeleteTask = (index: number) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      const updatedTasks = tasks.filter((_, i) => i !== index);
      setTasks(updatedTasks);
      // Clear editing state if deleting the task being edited
      if (editingIndex === index) {
        setEditingIndex(null);
      }
    }
  };

  const handleDeleteNextWeekTask = (index: number) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      const updatedTasks = nextWeekTasks.filter((_, i) => i !== index);
      setNextWeekTasks(updatedTasks);
      if (editingNextWeekIndex === index) {
        setEditingNextWeekIndex(null);
      }
    }
  };

  const handleDeletePreviousWeekTask = (index: number) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      const updatedTasks = previousWeekTasks.filter((_, i) => i !== index);
      setPreviousWeekTasks(updatedTasks);
      if (editingPreviousWeekIndex === index) {
        setEditingPreviousWeekIndex(null);
      }
    }
  };

  const handleDeleteNote = (index: number) => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      const updatedNotes = notes.filter((_, i) => i !== index);
      setNotes(updatedNotes);
      if (editingNoteIndex === index) {
        setEditingNoteIndex(null);
      }
    }
  };

  // Cinematic Mode - Motivational quotes
  const motivationalQuotes = [
    "Discipline creates freedom",
    "Consistency is magic",
    "Small steps lead to big victories",
    "You're crushing it, Shalin!",
    "Excellence is a habit, not an act",
    "Progress over perfection",
    "Every task completed is a promise kept",
    "You're unstoppable when you're focused",
    "This is what dedication looks like",
    "Champions are made in the everyday grind",
  ];

  const triggerCinematicMode = () => {
    const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    setCinematicQuote(randomQuote);
    setShowCinematicMode(true);

    // Play victory sound
    try {
      const audio = new Audio(
        "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHGm98OWhUBALTKXh8bllHAU2jdXzzn0pBSh+zPLaizsIGGS57OihUxEKTqvn77BdGAc4lNn0yHknBSl40fPaiDkIGWW58OahUhELT6zn77BeGQc5ldrzxnkpBSp50/PcijoIG2e98OiiUREMUbDp8LFfGgg7mNzzxHgrBSx+1vTrij0KHWq/8OqjURIMUrHq8LJgGwk9m+D0wncsBTCA2PTekD4LHm7D8eutUBQPVbXs8rVjHAo/oOL0v3QnBTKG2vTgjz4MH3HG8+ytVBQQVrnv9LhlHgpBouT1vXMmBTSI3/bnkEAOIHPJ9e2vVhYRWbzx9rtpIAokoub3vHQoBTaM4/fqkT4MKHXL9u+wWBkTXMD09cFsIgompe/6vXYpBjiO5fjtlEIQKXnO+O+yWxsUXsP199FyJg0prPH8x3osBjqR5/nwlkUQK3vR+PCzXRwUYMb399V5Kw8trvP+z4EuCDyT6vvynEgSLX7S+fC1YB4VYsn499Z+Lg8utfX/1IUxCT6V7PzxnkoPL4DU+vG3Yh8WZMz599qDMhAwtfj/1oY0Cj+Y7v3xoU4QL4LW+/K4ZCEXZs/59tyIMhEwtvv+14g3Cz6a8P3ypksQMILY/PS6ZiEXZ9D69+CLNhMxuP3+2Ik5Cz+b8v7yqE0RMYPa/fS8aCAYadL7+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6"
      );
      audio.volume = 0.3;
      audio.play().catch((e) => console.log("Audio play failed:", e));
    } catch (e) {
      console.log("Audio creation failed:", e);
    }

    // Auto-close after 10 seconds
    setTimeout(() => {
      setShowCinematicMode(false);
    }, 10000);
  };

  // Voice Command Functions
  const startCommandMode = () => {
    const recognition = getOrCreateRecognition();
    if (!recognition) {
      alert("Voice recognition is not supported in this browser.");
      return;
    }

    setIsCommandMode(true);
    setCommandText("");
    setCommandFeedback("");
    setShowCommandFeedback(false);

    recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const displayText = finalTranscript || interimTranscript;
      setCommandText(displayText);

      // If final, process the command
      if (finalTranscript) {
        setTimeout(() => {
          processVoiceCommand(finalTranscript.toLowerCase().trim());
        }, 500);
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error !== "no-speech" && event.error !== "network") {
        console.error("Command recognition error:", event.error);
        showFeedback("❌ Voice command error. Please try again.");
      }
      setIsCommandMode(false);
    };

    recognition.onend = () => {
      setIsCommandMode(false);
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Failed to start command recognition:", error);
      setIsCommandMode(false);
    }
  };

  const stopCommandMode = () => {
    const recognition = getOrCreateRecognition();
    if (recognition) {
      try {
        recognition.stop();
      } catch (e) {
        console.log("Error stopping command recognition:", e);
      }
    }
    setIsCommandMode(false);
    setCommandText("");
  };

  const showFeedback = (message: string) => {
    setCommandFeedback(message);
    setShowCommandFeedback(true);

    // Play success chime
    try {
      const audio = new Audio(
        "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHGm98OWhUBALTKXh8bllHAU2jdXzzn0pBSh+zPLaizsIGGS57OihUxEKTqvn77BdGAc4lNn0yHknBSl40fPaiDkIGWW58OahUhELT6zn77BeGQc5ldrzxnkpBSp50/PcijoIG2e98OiiUREMUbDp8LFfGgg7mNzzxHgrBSx+1vTrij0KHWq/8OqjURIMUrHq8LJgGwk9m+D0wncsBTCA2PTekD4LHm7D8eutUBQPVbXs8rVjHAo/oOL0v3QnBTKG2vTgjz4MH3HG8+ytVBQQVrnv9LhlHgpBouT1vXMmBTSI3/bnkEAOIHPJ9e2vVhYRWbzx9rtpIAokoub3vHQoBTaM4/fqkT4MKHXL9u+wWBkTXMD09cFsIgompe/6vXYpBjiO5fjtlEIQKXnO+O+yWxsUXsP199FyJg0prPH8x3osBjqR5/nwlkUQK3vR+PCzXRwUYMb399V5Kw8trvP+z4EuCDyT6vvynEgSLX7S+fC1YB4VYsn499Z+Lg8utfX/1IUxCT6V7PzxnkoPL4DU+vG3Yh8WZMz599qDMhAwtfj/1oY0Cj+Y7v3xoU4QL4LW+/K4ZCEXZs/59tyIMhEwtvv+14g3Cz6a8P3ypksQMILY/PS6ZiEXZ9D69+CLNhMxuP3+2Ik5Cz+b8v7yqE0RMYPa/fS8aCAYadL7+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6C0Cc8/7ypk4RMYLZ/fS9aCAYadL8+NuMOBQxufz+24k6"
      );
      audio.volume = 0.2;
      audio.play().catch((e) => console.log("Audio play failed:", e));
    } catch (e) {
      console.log("Audio creation failed:", e);
    }

    // Hide after 5 seconds
    setTimeout(() => {
      setShowCommandFeedback(false);
    }, 5000);
  };

  const processVoiceCommand = (command: string) => {
    console.log("Processing command:", command);

    // Mark all urgent tasks as completed
    if (command.includes("mark") && command.includes("urgent") && command.includes("complete")) {
      const updatedTasks = tasks.map((t) =>
        t.category === "Urgent" ? { ...t, completed: true } : t
      );
      setTasks(updatedTasks);
      showFeedback("✅ All urgent tasks marked complete!");
    }
    // Mark all tasks as completed
    else if (command.includes("mark all") && command.includes("complete")) {
      const updatedTasks = tasks.map((t) => ({ ...t, completed: true }));
      setTasks(updatedTasks);
      showFeedback("✅ All tasks marked complete!");
      setTimeout(() => triggerCinematicMode(), 1000);
    }
    // Show only work tasks
    else if (command.includes("show") && command.includes("work")) {
      setThisWeekFilter("Work");
      showFeedback("🎯 Showing only work tasks");
    }
    // Show only personal tasks
    else if (command.includes("show") && command.includes("personal")) {
      setThisWeekFilter("Personal");
      showFeedback("🎯 Showing only personal tasks");
    }
    // Show only urgent tasks
    else if (command.includes("show") && command.includes("urgent")) {
      setThisWeekFilter("Urgent");
      showFeedback("🎯 Showing only urgent tasks");
    }
    // Show all tasks
    else if (command.includes("show all") || command.includes("show everything")) {
      setThisWeekFilter("All");
      setPreviousWeekFilter("All");
      setNextWeekFilter("All");
      showFeedback("👁️ Showing all tasks");
    }
    // Add a task
    else if (command.includes("add") && (command.includes("task") || command.includes("to do"))) {
      let taskText = command;

      // Remove command keywords
      taskText = taskText
        .replace(/add (a )?task/gi, "")
        .replace(/add (a )?to do/gi, "")
        .trim();

      // Determine category
      let category = "Personal";
      if (command.includes("work") || command.includes("meeting") || command.includes("project")) {
        category = "Work";
        taskText = taskText.replace(/work|meeting|project/gi, "").trim();
      } else if (command.includes("urgent") || command.includes("important")) {
        category = "Urgent";
        taskText = taskText.replace(/urgent|important/gi, "").trim();
      } else if (command.includes("personal")) {
        taskText = taskText.replace(/personal/gi, "").trim();
      }

      // Determine which week
      if (command.includes("next week") || command.includes("tomorrow")) {
        if (taskText) {
          setNextWeekTasks([
            ...nextWeekTasks,
            { text: taskText, completed: false, category, subtasks: [] },
          ]);
          showFeedback(`✅ Added to next week: "${taskText}"`);
        }
      } else {
        if (taskText) {
          setTasks([...tasks, { text: taskText, completed: false, category, subtasks: [] }]);
          showFeedback(`✅ Added task: "${taskText}"`);
        }
      }
    }
    // Clear completed tasks
    else if (command.includes("clear") && command.includes("completed")) {
      const updatedTasks = tasks.filter((t) => !t.completed);
      setTasks(updatedTasks);
      showFeedback("🗑️ Cleared all completed tasks");
    } else {
      showFeedback(
        '❓ Command not recognized. Try: "mark all urgent tasks complete", "show only work tasks", or "add a task"'
      );
    }

    stopCommandMode();
  };

  // Filter function for tasks
  const filterTasks = (taskList: typeof tasks, filter: string, search: string) => {
    let filtered = taskList;

    // Apply filter
    if (filter === "Completed") {
      filtered = filtered.filter((t) => t.completed);
    } else if (filter === "Pending") {
      filtered = filtered.filter((t) => !t.completed);
    } else if (filter === "Work" || filter === "Personal" || filter === "Urgent") {
      filtered = filtered.filter((t) => t.category === filter);
    }

    // Apply search
    if (search.trim() !== "") {
      filtered = filtered.filter((t) => t.text.toLowerCase().includes(search.toLowerCase()));
    }

    return filtered;
  };

  // Function to calculate week number
  const getWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return weekNo;
  };

  // Get current date info
  const today = new Date();
  const currentWeekNumber = getWeekNumber(today);
  const currentDateFormatted = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;

  // Get previous week info
  const previousWeekDate = new Date(today);
  previousWeekDate.setDate(today.getDate() - 7);
  const previousWeekNumber = getWeekNumber(previousWeekDate);
  const previousWeekStart = new Date(previousWeekDate);
  previousWeekStart.setDate(previousWeekDate.getDate() - previousWeekDate.getDay());
  const previousWeekEnd = new Date(previousWeekStart);
  previousWeekEnd.setDate(previousWeekStart.getDate() + 6);
  const previousWeekRange = `${String(previousWeekStart.getDate()).padStart(2, "0")}/${String(previousWeekStart.getMonth() + 1).padStart(2, "0")} - ${String(previousWeekEnd.getDate()).padStart(2, "0")}/${String(previousWeekEnd.getMonth() + 1).padStart(2, "0")}/${previousWeekEnd.getFullYear()}`;

  // Get next week info
  const nextWeekDate = new Date(today);
  nextWeekDate.setDate(today.getDate() + 7);
  const nextWeekNumber = getWeekNumber(nextWeekDate);
  const nextWeekStart = new Date(nextWeekDate);
  nextWeekStart.setDate(nextWeekDate.getDate() - nextWeekDate.getDay());
  const nextWeekEnd = new Date(nextWeekStart);
  nextWeekEnd.setDate(nextWeekStart.getDate() + 6);
  const nextWeekRange = `${String(nextWeekStart.getDate()).padStart(2, "0")}/${String(nextWeekStart.getMonth() + 1).padStart(2, "0")} - ${String(nextWeekEnd.getDate()).padStart(2, "0")}/${String(nextWeekEnd.getMonth() + 1).padStart(2, "0")}/${nextWeekEnd.getFullYear()}`;

  const sensorsPreviousWeek = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEndPreviousWeek = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = previousWeekTasks.findIndex((_, i) => `prev-task-${i}` === active.id);
      const newIndex = previousWeekTasks.findIndex((_, i) => `prev-task-${i}` === over.id);
      setPreviousWeekTasks(arrayMove(previousWeekTasks, oldIndex, newIndex));
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((_, i) => `task-${i}` === active.id);
      const newIndex = tasks.findIndex((_, i) => `task-${i}` === over.id);
      setTasks(arrayMove(tasks, oldIndex, newIndex));
    }
  };

  const sensorsNextWeek = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEndNextWeek = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = nextWeekTasks.findIndex((_, i) => `next-task-${i}` === active.id);
      const newIndex = nextWeekTasks.findIndex((_, i) => `next-task-${i}` === over.id);
      setNextWeekTasks(arrayMove(nextWeekTasks, oldIndex, newIndex));
    }
  };

  // Unified cross-week drag handler
  const handleCrossWeekDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Determine source and destination lists
    let sourceList: "prev" | "this" | "next" | null = null;
    let destList: "prev" | "this" | "next" | null = null;
    let activeIndex = -1;
    let overIndex = -1;

    // Find source
    if (activeId.startsWith("prev-task-")) {
      sourceList = "prev";
      activeIndex = parseInt(activeId.replace("prev-task-", ""));
    } else if (activeId.startsWith("next-task-")) {
      sourceList = "next";
      activeIndex = parseInt(activeId.replace("next-task-", ""));
    } else if (activeId.startsWith("task-")) {
      sourceList = "this";
      activeIndex = parseInt(activeId.replace("task-", ""));
    }

    // Find destination
    if (overId.startsWith("prev-task-") || overId === "prev-droppable") {
      destList = "prev";
      overIndex = overId === "prev-droppable" ? -1 : parseInt(overId.replace("prev-task-", ""));
    } else if (overId.startsWith("next-task-") || overId === "next-droppable") {
      destList = "next";
      overIndex = overId === "next-droppable" ? -1 : parseInt(overId.replace("next-task-", ""));
    } else if (overId.startsWith("task-") || overId === "this-droppable") {
      destList = "this";
      overIndex = overId === "this-droppable" ? -1 : parseInt(overId.replace("task-", ""));
    }

    if (!sourceList || !destList || activeIndex < 0) return;

    // Get source task
    let sourceTask;
    if (sourceList === "prev") sourceTask = previousWeekTasks[activeIndex];
    else if (sourceList === "this") sourceTask = tasks[activeIndex];
    else sourceTask = nextWeekTasks[activeIndex];

    if (!sourceTask) return;

    // Same list reordering
    if (sourceList === destList && overIndex >= 0) {
      if (sourceList === "prev") {
        setPreviousWeekTasks(arrayMove(previousWeekTasks, activeIndex, overIndex));
      } else if (sourceList === "this") {
        setTasks(arrayMove(tasks, activeIndex, overIndex));
      } else {
        setNextWeekTasks(arrayMove(nextWeekTasks, activeIndex, overIndex));
      }
      return;
    }

    // Cross-week movement
    if (sourceList !== destList) {
      // Remove from source
      if (sourceList === "prev") {
        setPreviousWeekTasks(previousWeekTasks.filter((_, i) => i !== activeIndex));
      } else if (sourceList === "this") {
        setTasks(tasks.filter((_, i) => i !== activeIndex));
      } else {
        setNextWeekTasks(nextWeekTasks.filter((_, i) => i !== activeIndex));
      }

      // Add to destination
      if (destList === "prev") {
        const insertIndex = overIndex >= 0 ? overIndex : previousWeekTasks.length;
        const newTasks = [...previousWeekTasks];
        newTasks.splice(insertIndex, 0, sourceTask);
        setPreviousWeekTasks(newTasks);
      } else if (destList === "this") {
        const insertIndex = overIndex >= 0 ? overIndex : tasks.length;
        const newTasks = [...tasks];
        newTasks.splice(insertIndex, 0, sourceTask);
        setTasks(newTasks);
      } else {
        const insertIndex = overIndex >= 0 ? overIndex : nextWeekTasks.length;
        const newTasks = [...nextWeekTasks];
        newTasks.splice(insertIndex, 0, sourceTask);
        setNextWeekTasks(newTasks);
      }
    }
  };

  // Calculate totals across all weeks
  const allTasks = [...previousWeekTasks, ...tasks, ...nextWeekTasks];
  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((task) => task.completed).length;
  const tasksLeft = totalTasks - completedTasks;

  // Chart data calculations
  // Pie Chart - Task Status
  const pieChartData = [
    { name: "Completed", value: completedTasks, color: "#10b981" },
    { name: "Remaining", value: tasksLeft, color: "#ef4444" },
  ];

  // Bar Chart - Tasks per Week
  const barChartData = [
    {
      name: "Previous Week",
      completed: previousWeekTasks.filter((t) => t.completed).length,
      incomplete: previousWeekTasks.filter((t) => !t.completed).length,
      total: previousWeekTasks.length,
    },
    {
      name: "This Week",
      completed: tasks.filter((t) => t.completed).length,
      incomplete: tasks.filter((t) => !t.completed).length,
      total: tasks.length,
    },
    {
      name: "Next Week",
      completed: nextWeekTasks.filter((t) => t.completed).length,
      incomplete: nextWeekTasks.filter((t) => !t.completed).length,
      total: nextWeekTasks.length,
    },
  ];

  // Donut Chart - Task Categories (including notes)
  const workTasks = allTasks.filter((t) => t.category === "Work").length;
  const personalTasks = allTasks.filter((t) => t.category === "Personal").length;
  const urgentTasks = allTasks.filter((t) => t.category === "Urgent").length;

  const workNotes = notes.filter((n) => n.category === "Work").length;
  const personalNotes = notes.filter((n) => n.category === "Personal").length;
  const urgentNotes = notes.filter((n) => n.category === "Urgent").length;

  const donutChartData = [
    {
      name: "Work",
      value: workTasks + workNotes,
      tasks: workTasks,
      notes: workNotes,
      color: "#3b82f6",
    },
    {
      name: "Personal",
      value: personalTasks + personalNotes,
      tasks: personalTasks,
      notes: personalNotes,
      color: "#eab308",
    },
    {
      name: "Urgent",
      value: urgentTasks + urgentNotes,
      tasks: urgentTasks,
      notes: urgentNotes,
      color: "#ef4444",
    },
  ];

  // Progress percentages for each week
  const previousWeekProgress =
    previousWeekTasks.length > 0
      ? (previousWeekTasks.filter((t) => t.completed).length / previousWeekTasks.length) * 100
      : 0;
  const thisWeekProgress =
    tasks.length > 0 ? (tasks.filter((t) => t.completed).length / tasks.length) * 100 : 0;
  const nextWeekProgress =
    nextWeekTasks.length > 0
      ? (nextWeekTasks.filter((t) => t.completed).length / nextWeekTasks.length) * 100
      : 0;
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="bg-gray-900 shadow-sm p-6 border-b border-gray-800">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-semibold text-white">
            Shalin's Weekly Dashboard
          </h1>
          <div className="flex items-center gap-3">
            {/* Voice Command Mode Button */}
            <button
              onClick={isCommandMode ? stopCommandMode : startCommandMode}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                isCommandMode
                  ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
                  : "bg-purple-600 hover:bg-purple-700 text-white"
              }`}
            >
              <span className="text-lg">🎤</span>
              {isCommandMode ? "Listening..." : "Command Mode"}
            </button>

            {/* Notification Status */}
            {typeof window !== "undefined" && "Notification" in window && (
              <button
                onClick={() => {
                  if (Notification.permission === "default") {
                    Notification.requestPermission();
                  } else if (Notification.permission === "granted") {
                    new Notification("Notifications Enabled! ✅", {
                      body: "You will receive alerts for upcoming task deadlines.",
                    });
                  }
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  typeof window !== "undefined" && Notification.permission === "granted"
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : "bg-yellow-600 hover:bg-yellow-700 text-white"
                }`}
              >
                {typeof window !== "undefined" && Notification.permission === "granted"
                  ? "🔔 Notifications On"
                  : "🔕 Enable Notifications"}
              </button>
            )}
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Voice Command Box */}
      {isCommandMode && (
        <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-2xl px-4">
          <div className="bg-purple-900 border-2 border-purple-500 rounded-lg p-6 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="animate-pulse">🎤</span>
                Voice Command Active
              </h3>
              <button onClick={stopCommandMode} className="text-white hover:text-red-400 text-2xl">
                ✖
              </button>
            </div>
            <div className="bg-black bg-opacity-50 rounded p-4 min-h-[60px] flex items-center">
              <p className="text-white text-lg">{commandText || "Listening... Say a command"}</p>
            </div>
            <div className="mt-4 text-sm text-gray-300 space-y-1">
              <p>
                <strong>Try saying:</strong>
              </p>
              <p>• "Mark all urgent tasks complete"</p>
              <p>• "Show only work tasks"</p>
              <p>• "Add a task"</p>
              <p>• "Clear completed tasks"</p>
            </div>
          </div>
        </div>
      )}

      {/* Command Feedback Toast */}
      {showCommandFeedback && (
        <div className="fixed top-24 right-8 z-50 animate-fadeIn">
          <div className="bg-green-600 text-white px-6 py-4 rounded-lg shadow-2xl border-2 border-green-400 flex items-center gap-3">
            <span className="text-2xl">{commandFeedback.split(" ")[0]}</span>
            <span className="text-lg font-medium">
              {commandFeedback.substring(commandFeedback.indexOf(" ") + 1)}
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Graphs Section */}
        <section className="bg-gray-900 rounded-lg p-6 min-h-[300px] border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-6">Graphs</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Pie Chart - Task Status */}
            <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-3 text-center">Task Status</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value }) => `${value}`}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      color: "#fff",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2 text-sm">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  Completed: {completedTasks}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Remaining: {tasksLeft}
                </span>
              </div>
            </div>

            {/* Bar Chart - Tasks per Week */}
            <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-3 text-center">Tasks per Week</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} />
                  <YAxis tick={{ fill: "#9ca3af" }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      color: "#fff",
                    }}
                    formatter={(value, name) => [
                      value,
                      name === "completed" ? "Completed" : "Incomplete",
                    ]}
                    labelFormatter={(label) => {
                      const item = barChartData.find((d) => d.name === label);
                      return item ? `${label}: ${item.completed}/${item.total} completed` : label;
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="incomplete" stackId="a" fill="#ef4444" name="Incomplete" />
                  <Bar dataKey="completed" stackId="a" fill="#10b981" name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Donut Chart - Task Categories */}
            <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-3 text-center">
                Categories (Tasks + Notes)
              </h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={donutChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ value }: any) => (value > 0 ? `${value}` : "")}
                    outerRadius={70}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {donutChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #374151",
                      color: "#fff",
                    }}
                    formatter={(value: any, name: any, props: any) => {
                      const tasks = props.payload.tasks || 0;
                      const notes = props.payload.notes || 0;
                      return [`${value} (${tasks} tasks, ${notes} notes)`, name];
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-3 mt-2 text-xs flex-wrap">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                  Work: {workTasks}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
                  Personal: {personalTasks}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Urgent: {urgentTasks}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Task Summary Section */}
        <section className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-4">Task Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Tasks Card */}
            <div className="bg-blue-600 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-white text-lg font-medium mb-2">Total Tasks</h3>
              <p className="text-white text-4xl font-bold">{totalTasks}</p>
            </div>

            {/* Tasks Left Card */}
            <div className="bg-orange-600 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-white text-lg font-medium mb-2">Tasks Left</h3>
              <p className="text-white text-4xl font-bold">{tasksLeft}</p>
            </div>

            {/* Tasks Completed Card */}
            <div className="bg-green-600 rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow duration-300">
              <h3 className="text-white text-lg font-medium mb-2">Tasks Completed</h3>
              <p className="text-white text-4xl font-bold">{completedTasks}</p>
            </div>
          </div>
        </section>

        {/* Daily Summary Section */}
        <section className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-4">📊 Daily Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Tasks Completed Today */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Completed Today</h3>
              <p className="text-green-400 text-3xl font-bold">
                {tasks.filter((t) => t.completed).length}
              </p>
              <p className="text-gray-500 text-xs mt-1">This week's tasks</p>
            </div>

            {/* Tasks Remaining Today */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Remaining Today</h3>
              <p className="text-orange-400 text-3xl font-bold">
                {tasks.filter((t) => !t.completed).length}
              </p>
              <p className="text-gray-500 text-xs mt-1">This week's tasks</p>
            </div>

            {/* Weekly Completion Rate */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Weekly Avg</h3>
              <p className="text-blue-400 text-3xl font-bold">
                {Math.round(
                  ((tasks.filter((t) => t.completed).length +
                    previousWeekTasks.filter((t) => t.completed).length +
                    nextWeekTasks.filter((t) => t.completed).length) /
                    (tasks.length + previousWeekTasks.length + nextWeekTasks.length)) *
                    100
                ) || 0}
                %
              </p>
              <p className="text-gray-500 text-xs mt-1">Completion rate</p>
            </div>

            {/* Overdue Tasks */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Overdue Tasks</h3>
              <p className="text-red-400 text-3xl font-bold">
                {
                  [...previousWeekTasks, ...tasks, ...nextWeekTasks].filter(
                    (t) => !t.completed && t.deadline && new Date(t.deadline) < new Date()
                  ).length
                }
              </p>
              <p className="text-gray-500 text-xs mt-1">Needs attention</p>
            </div>
          </div>
        </section>

        {/* Task Lists Section */}
        <section className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-4">Task Lists</h2>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleCrossWeekDragEnd}
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Previous Week */}
              <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-semibold text-white">Previous Week</h3>
                  <div style={{ width: 50, height: 50 }}>
                    <CircularProgressbar
                      value={previousWeekProgress}
                      text={`${Math.round(previousWeekProgress)}%`}
                      styles={buildStyles({
                        textSize: "24px",
                        pathColor: "#10b981",
                        textColor: "#fff",
                        trailColor: "#374151",
                      })}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-3">
                  WK: {previousWeekNumber} | {previousWeekRange}
                </p>

                {/* Filter and Search */}
                <div className="mb-3 space-y-2">
                  <select
                    value={previousWeekFilter}
                    onChange={(e) => setPreviousWeekFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All">All</option>
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={previousWeekSearch}
                    onChange={(e) => setPreviousWeekSearch(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <SortableContext
                  items={filterTasks(previousWeekTasks, previousWeekFilter, previousWeekSearch).map(
                    (_, i) => `prev-task-${i}`
                  )}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-2 text-gray-300">
                    {filterTasks(previousWeekTasks, previousWeekFilter, previousWeekSearch).map(
                      (task, index) => {
                        // Find original index for editing
                        const originalIndex = previousWeekTasks.indexOf(task);
                        return (
                          <SortableTaskItem
                            key={`prev-task-${originalIndex}`}
                            task={task}
                            index={originalIndex}
                            onToggleComplete={handleTogglePreviousWeekComplete}
                            idPrefix="prev-task"
                            isEditing={editingPreviousWeekIndex === originalIndex}
                            editingText={editingPreviousWeekText}
                            onEditingTextChange={setEditingPreviousWeekText}
                            onEdit={handleEditPreviousWeekTask}
                            onSave={handleSavePreviousWeekEdit}
                            onCancel={handleCancelPreviousWeekEdit}
                            onUpdateSubtasks={handleUpdatePreviousWeekSubtasks}
                            onDelete={handleDeletePreviousWeekTask}
                          />
                        );
                      }
                    )}
                  </ul>
                </SortableContext>
              </div>

              {/* This Week */}
              <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-semibold text-white">This Week</h3>
                  <div style={{ width: 50, height: 50 }}>
                    <CircularProgressbar
                      value={thisWeekProgress}
                      text={`${Math.round(thisWeekProgress)}%`}
                      styles={buildStyles({
                        textSize: "24px",
                        pathColor: "#10b981",
                        textColor: "#fff",
                        trailColor: "#374151",
                      })}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-3">
                  WK: {currentWeekNumber} | {currentDateFormatted}
                </p>

                {/* Filter and Search */}
                <div className="mb-3 space-y-2">
                  <select
                    value={thisWeekFilter}
                    onChange={(e) => setThisWeekFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All">All</option>
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={thisWeekSearch}
                    onChange={(e) => setThisWeekSearch(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Add Task Input with Category Dropdown */}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.ctrlKey) {
                          handleAddTask();
                        }
                      }}
                      placeholder={isRecordingThisWeek ? "Listening..." : "New task..."}
                      className="flex-1 px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      disabled={isRecordingThisWeek}
                    />
                    <select
                      value={newTaskCategory}
                      onChange={(e) => setNewTaskCategory(e.target.value)}
                      className="px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      disabled={isRecordingThisWeek}
                    >
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                  <input
                    type="date"
                    value={newTaskDeadline}
                    onChange={(e) => setNewTaskDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Deadline (optional)"
                    disabled={isRecordingThisWeek}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddTask}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                      disabled={isRecordingThisWeek}
                    >
                      Add Task
                    </button>
                    {!isRecordingThisWeek ? (
                      <button
                        onClick={startVoiceRecordingThisWeek}
                        className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors duration-200 text-sm font-medium flex items-center gap-2"
                        title="Voice Input"
                      >
                        <span className="text-lg">🎤</span>
                        Voice
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => stopVoiceRecording("this")}
                          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors duration-200 text-sm font-medium animate-pulse"
                        >
                          ⏹️ Done
                        </button>
                        <button
                          onClick={() => cancelVoiceRecording("this")}
                          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors duration-200 text-sm font-medium"
                        >
                          ✖️ Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  {isRecordingThisWeek && (
                    <div className="flex items-center gap-2 text-red-500 text-sm animate-pulse">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                      Recording... Speak now
                    </div>
                  )}
                </div>

                <SortableContext
                  items={filterTasks(tasks, thisWeekFilter, thisWeekSearch).map(
                    (_, i) => `task-${i}`
                  )}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-2 text-gray-300">
                    {filterTasks(tasks, thisWeekFilter, thisWeekSearch).map((task, index) => {
                      // Find original index for editing
                      const originalIndex = tasks.indexOf(task);
                      return (
                        <SortableTaskItem
                          key={`task-${originalIndex}`}
                          task={task}
                          index={originalIndex}
                          onToggleComplete={handleToggleComplete}
                          isEditing={editingIndex === originalIndex}
                          editingText={editingText}
                          onEditingTextChange={setEditingText}
                          onEdit={handleEditTask}
                          onSave={handleSaveEdit}
                          onCancel={handleCancelEdit}
                          onUpdateSubtasks={handleUpdateSubtasks}
                          onDelete={handleDeleteTask}
                        />
                      );
                    })}
                  </ul>
                </SortableContext>
              </div>

              {/* Next Week */}
              <div className="bg-gray-800 rounded-lg p-4 shadow-lg border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xl font-semibold text-white">Next Week</h3>
                  <div style={{ width: 50, height: 50 }}>
                    <CircularProgressbar
                      value={nextWeekProgress}
                      text={`${Math.round(nextWeekProgress)}%`}
                      styles={buildStyles({
                        textSize: "24px",
                        pathColor: "#10b981",
                        textColor: "#fff",
                        trailColor: "#374151",
                      })}
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-3">
                  WK: {nextWeekNumber} | {nextWeekRange}
                </p>

                {/* Filter and Search */}
                <div className="mb-3 space-y-2">
                  <select
                    value={nextWeekFilter}
                    onChange={(e) => setNextWeekFilter(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="All">All</option>
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={nextWeekSearch}
                    onChange={(e) => setNextWeekSearch(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {/* Add Task Input with Category Dropdown */}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNextWeekTask}
                      onChange={(e) => setNewNextWeekTask(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.ctrlKey) {
                          handleAddNextWeekTask();
                        }
                      }}
                      placeholder={isRecordingNextWeek ? "Listening..." : "New task..."}
                      className="flex-1 px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      disabled={isRecordingNextWeek}
                    />
                    <select
                      value={newNextWeekTaskCategory}
                      onChange={(e) => setNewNextWeekTaskCategory(e.target.value)}
                      className="px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      disabled={isRecordingNextWeek}
                    >
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Urgent">Urgent</option>
                    </select>
                  </div>
                  <input
                    type="date"
                    value={newNextWeekTaskDeadline}
                    onChange={(e) => setNewNextWeekTaskDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Deadline (optional)"
                    disabled={isRecordingNextWeek}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddNextWeekTask}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors duration-200 text-sm font-medium"
                      disabled={isRecordingNextWeek}
                    >
                      Add Task
                    </button>
                    {!isRecordingNextWeek ? (
                      <button
                        onClick={startVoiceRecordingNextWeek}
                        className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors duration-200 text-sm font-medium flex items-center gap-2"
                        title="Voice Input"
                      >
                        <span className="text-lg">🎤</span>
                        Voice
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => stopVoiceRecording("next")}
                          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors duration-200 text-sm font-medium animate-pulse"
                        >
                          ⏹️ Done
                        </button>
                        <button
                          onClick={() => cancelVoiceRecording("next")}
                          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors duration-200 text-sm font-medium"
                        >
                          ✖️ Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  {isRecordingNextWeek && (
                    <div className="flex items-center gap-2 text-red-500 text-sm animate-pulse">
                      <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
                      Recording... Speak now
                    </div>
                  )}
                </div>

                <SortableContext
                  items={filterTasks(nextWeekTasks, nextWeekFilter, nextWeekSearch).map(
                    (_, i) => `next-task-${i}`
                  )}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="space-y-2 text-gray-300">
                    {filterTasks(nextWeekTasks, nextWeekFilter, nextWeekSearch).map(
                      (task, index) => {
                        // Find original index for editing
                        const originalIndex = nextWeekTasks.indexOf(task);
                        return (
                          <SortableTaskItem
                            key={`next-task-${originalIndex}`}
                            task={task}
                            index={originalIndex}
                            onToggleComplete={handleToggleNextWeekComplete}
                            idPrefix="next-task"
                            isEditing={editingNextWeekIndex === originalIndex}
                            editingText={editingNextWeekText}
                            onEditingTextChange={setEditingNextWeekText}
                            onEdit={handleEditNextWeekTask}
                            onSave={handleSaveNextWeekEdit}
                            onCancel={handleCancelNextWeekEdit}
                            onUpdateSubtasks={handleUpdateNextWeekSubtasks}
                            onDelete={handleDeleteNextWeekTask}
                          />
                        );
                      }
                    )}
                  </ul>
                </SortableContext>
              </div>
            </div>
          </DndContext>
        </section>

        {/* Notes Section */}
        <section className="bg-gray-900 rounded-lg p-6 border border-gray-800">
          <h2 className="text-2xl font-semibold text-white mb-4">Notes</h2>
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            className="w-full h-40 p-4 rounded-lg border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none mb-4"
            placeholder={isRecordingNote ? "Listening..." : "Write your notes here…"}
            disabled={isRecordingNote}
          />
          <div className="flex gap-3 mb-4">
            <select
              value={noteCategory}
              onChange={(e) => setNoteCategory(e.target.value)}
              className="px-4 py-2 bg-gray-700 text-white rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isRecordingNote}
            >
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Urgent">Urgent</option>
            </select>
            <button
              onClick={handleAddNote}
              className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
              disabled={isRecordingNote}
            >
              Add Note
            </button>
            {!isRecordingNote ? (
              <button
                onClick={startVoiceRecordingNote}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors duration-200 flex items-center gap-2"
                title="Voice Input"
              >
                <span className="text-lg">🎤</span>
                Voice
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={stopVoiceRecordingNote}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors duration-200 animate-pulse"
                >
                  ⏹️ Done
                </button>
                <button
                  onClick={cancelVoiceRecordingNote}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors duration-200"
                >
                  ✖️ Cancel
                </button>
              </div>
            )}
          </div>
          {isRecordingNote && (
            <div className="flex items-center gap-2 text-red-500 text-sm animate-pulse mb-4">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
              Recording... Speak now
            </div>
          )}

          {/* Notes List */}
          {notes.length > 0 && (
            <div className="mt-6 space-y-3">
              {notes.map((note, index) => (
                <div
                  key={index}
                  className="bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-700"
                >
                  {editingNoteIndex === index ? (
                    <div className="space-y-3">
                      <textarea
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && e.ctrlKey) {
                            handleSaveNoteEdit(index);
                          }
                        }}
                        className="w-full h-32 p-3 rounded border border-gray-600 bg-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveNoteEdit(index)}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelNoteEdit}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors duration-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            note.category === "Work"
                              ? "bg-blue-500 text-white"
                              : note.category === "Personal"
                                ? "bg-yellow-500 text-white"
                                : "bg-red-500 text-white"
                          }`}
                        >
                          {note.category}
                        </span>
                      </div>
                      <p className="text-gray-200 whitespace-pre-wrap mb-3">{note.text}</p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditNote(index)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors duration-200"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteNote(index)}
                          className="px-3 py-1 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors duration-200"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Cinematic Mode Overlay */}
      {showCinematicMode && (
        <>
          <style>{`
                        @keyframes firework {
                            0% { transform: scale(0) translateY(0); opacity: 1; }
                            50% { transform: scale(2) translateY(-100px); opacity: 0.8; }
                            100% { transform: scale(0) translateY(-200px); opacity: 0; }
                        }
                        @keyframes fadeIn {
                            from { opacity: 0; transform: translateY(20px); }
                            to { opacity: 1; transform: translateY(0); }
                        }
                        @keyframes gradientShift {
                            0% { background-position: 0% 50%; }
                            50% { background-position: 100% 50%; }
                            100% { background-position: 0% 50%; }
                        }
                        .animate-firework { animation: firework 3s ease-out infinite; }
                        .animate-fadeIn { animation: fadeIn 1s ease-out forwards; }
                        .gradient-animate { 
                            background-size: 200% 200%;
                            animation: gradientShift 5s ease infinite;
                        }
                    `}</style>
          <div
            className="fixed inset-0 z-50 flex items-center justify-center gradient-animate"
            style={{
              backgroundImage:
                "linear-gradient(135deg, #000000 0%, #4a0e4e 25%, #000000 50%, #1a0033 75%, #000000 100%)",
            }}
          >
            {/* Fireworks Animation */}
            <div className="absolute inset-0 overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute rounded-full animate-firework"
                  style={{
                    width: Math.random() * 10 + 5 + "px",
                    height: Math.random() * 10 + 5 + "px",
                    left: Math.random() * 100 + "%",
                    top: Math.random() * 100 + "%",
                    backgroundColor: ["#FF6B6B", "#4ECDC4", "#FFE66D", "#A8E6CF", "#FF8B94"][
                      Math.floor(Math.random() * 5)
                    ],
                    animationDelay: Math.random() * 2 + "s",
                    animationDuration: Math.random() * 3 + 2 + "s",
                  }}
                />
              ))}
            </div>

            {/* Content */}
            <div className="relative z-10 text-center px-8 animate-fadeIn">
              <div className="text-8xl mb-6 animate-bounce">🎬</div>
              <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 bg-clip-text text-transparent">
                Shalin's Week{" "}
                {(() => {
                  const now = new Date();
                  const start = new Date(now.getFullYear(), 0, 1);
                  const diff = now.getTime() - start.getTime();
                  const oneWeek = 1000 * 60 * 60 * 24 * 7;
                  return Math.ceil(diff / oneWeek);
                })()}
              </h1>
              <h2 className="text-5xl font-bold text-white mb-8">Mission Completed! 🎉</h2>
              <p
                className="text-3xl text-yellow-300 italic font-light animate-fadeIn"
                style={{ animationDelay: "1s" }}
              >
                "{cinematicQuote}"
              </p>
              <div
                className="mt-8 text-xl text-gray-300 animate-fadeIn"
                style={{ animationDelay: "2s" }}
              >
                All tasks conquered. You're unstoppable! 💪
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={() => setShowCinematicMode(false)}
              className="absolute top-8 right-8 text-white text-4xl hover:text-red-500 transition-colors duration-200 z-20"
            >
              ✖
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// Main Page Component
export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
  };

  return (
    <>{isLoggedIn ? <Dashboard onLogout={handleLogout} /> : <LoginPage onLogin={handleLogin} />}</>
  );
}
