import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import Layout from "../components/Layout";
import { useState } from "react";
import { Plus, GripVertical } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";
import { motion, AnimatePresence } from "framer-motion";

const columns = [
  { id: "inbox", label: "INBOX", color: "blue", dotClass: "bg-blue" },
  { id: "assigned", label: "ASSIGNED", color: "purple", dotClass: "bg-purple" },
  { id: "running", label: "RUNNING", color: "cyan", dotClass: "bg-cyan animate-pulse" },
  { id: "review", label: "REVIEW", color: "orange", dotClass: "bg-orange" },
  { id: "done", label: "DONE", color: "green", dotClass: "bg-green" },
] as const;

type Status = typeof columns[number]["id"];

export default function Tasks() {
  const kanban = useQuery(api.tasks.getKanban);
  const updateStatus = useMutation(api.tasks.updateStatus);
  const createTask = useMutation(api.tasks.create);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [showNewTask, setShowNewTask] = useState(false);

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim()) return;
    await createTask({ title: newTaskTitle.trim() });
    setNewTaskTitle("");
    setShowNewTask(false);
  };

  const handleDrop = async (taskId: Id<"tasks">, newStatus: Status) => {
    await updateStatus({ id: taskId, status: newStatus });
  };

  const priorityStripe: Record<string, string> = {
    urgent: "bg-red",
    high: "bg-orange",
    medium: "bg-blue",
    low: "bg-muted",
  };

  const totalTasks = Object.values(kanban || {}).reduce((sum, tasks) => sum + tasks.length, 0);

  return (
    <Layout>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 space-y-6">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <h1 className="font-sans text-2xl font-bold text-white">Tasks</h1>
            <span className="px-2 py-1 bg-surface-light rounded-full text-xs font-mono text-muted">
              {totalTasks}
            </span>
          </div>
          <button
            onClick={() => setShowNewTask(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white text-bg rounded-xl font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            New Task
          </button>
        </motion.div>

        {/* New Task Modal */}
        <AnimatePresence>
          {showNewTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50"
              onClick={() => setShowNewTask(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-xl font-bold mb-4">New Task</h2>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Task title..."
                  className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 mb-4 focus:outline-none focus:border-blue text-white placeholder-muted"
                  autoFocus
                  onKeyDown={(e) => e.key === "Enter" && handleCreateTask()}
                />
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setShowNewTask(false)}
                    className="px-4 py-2 text-muted hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateTask}
                    className="px-4 py-2 bg-blue rounded-xl font-medium hover:opacity-90"
                  >
                    Create
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Kanban Board — horizontally scrollable on mobile */}
        <div className="overflow-x-auto pb-4">
        <div className="grid grid-cols-5 gap-4 min-w-[700px] sm:min-w-0">
          {columns.map((column, colIndex) => (
            <motion.div
              key={column.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: colIndex * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-3"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${column.dotClass}`} />
                  <h3 className="font-mono text-[11px] tracking-wider text-white/80">
                    {column.label}
                  </h3>
                </div>
                <span className="w-5 h-5 rounded-full bg-surface-light flex items-center justify-center text-[10px] text-muted font-mono">
                  {kanban?.[column.id]?.length ?? 0}
                </span>
              </div>

              {/* Column Content */}
              <div
                className="space-y-2 min-h-[500px] border-b-2 border-dashed border-border/50 pb-4"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const taskId = e.dataTransfer.getData("taskId");
                  if (taskId) handleDrop(taskId as Id<"tasks">, column.id);
                }}
              >
                <AnimatePresence mode="popLayout">
                  {kanban?.[column.id]?.map((task) => (
                    <motion.div
                      key={task._id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData("taskId", task._id)}
                      className="group relative p-4 bg-surface border border-border rounded-xl cursor-grab active:cursor-grabbing hover:border-border-light transition-colors"
                    >
                      {/* Priority stripe */}
                      <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r ${priorityStripe[task.priority]}`} />
                      
                      {/* Drag handle (show on hover) */}
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <GripVertical className="w-3 h-3 text-muted" />
                      </div>

                      <div className="pl-3">
                        <p className="font-medium text-sm text-white/90 mb-1">{task.title}</p>
                        
                        {task.description && (
                          <p className="text-xs text-muted line-clamp-2 mb-2">
                            {task.description}
                          </p>
                        )}
                        
                        {/* Bottom row: assignee + due date + priority */}
                        <div className="flex items-center gap-2 text-xs">
                          {task.assignee && (
                            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue to-purple flex items-center justify-center text-[10px] font-bold text-white">
                              {task.assignee.charAt(0).toUpperCase()}
                            </div>
                          )}
                          {task.dueDate && (
                            <span className="text-muted">{new Date(task.dueDate).toLocaleDateString()}</span>
                          )}
                          <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-medium ${
                            task.priority === "urgent" ? "bg-red/20 text-red" :
                            task.priority === "high" ? "bg-orange/20 text-orange" :
                            task.priority === "medium" ? "bg-blue/20 text-blue" :
                            "bg-muted/20 text-muted"
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
        </div>
      </div>
    </Layout>
  );
}
