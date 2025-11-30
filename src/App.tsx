import React, { useState, useRef, useEffect } from 'react';
import { Calendar, Search, Filter, X } from 'lucide-react';
import Header from './components/Header';
import FiltersPanel from './components/FiltersPanel';
import TaskModal from './components/TaskModal';
import CalendarGrid from './components/CalendarGrid';

// Types
export type TaskCategory = 'To Do' | 'In Progress' | 'Review' | 'Completed';

export interface Task {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  category: TaskCategory;
}

interface DragState {
  isSelecting: boolean;
  startDate: string | null;
  endDate: string | null;
  selectedDates: string[];
}

interface TaskDragState {
  isDragging: boolean;
  taskId: string | null;
  dragType: 'move' | 'resize-left' | 'resize-right' | null;
  offsetDays: number;
  currentDate: string | null;
}

export const CATEGORY_COLORS = {
  'To Do': { bg: 'bg-blue-500', border: 'border-blue-600', hover: 'hover:bg-blue-600' },
  'In Progress': { bg: 'bg-yellow-500', border: 'border-yellow-600', hover: 'hover:bg-yellow-600' },
  'Review': { bg: 'bg-purple-500', border: 'border-purple-600', hover: 'hover:bg-purple-600' },
  'Completed': { bg: 'bg-green-500', border: 'border-green-600', hover: 'hover:bg-green-600' }
};

const App: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState<Task[]>(() => {
    const stored = localStorage.getItem('calendar_tasks');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {}
    }
    return [];
  });

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('calendar_tasks', JSON.stringify(tasks));
  }, [tasks]);
  const [dragState, setDragState] = useState<DragState>({
    isSelecting: false,
    startDate: null,
    endDate: null,
    selectedDates: []
  });
  const [taskDragState, setTaskDragState] = useState<TaskDragState>({
    isDragging: false,
    taskId: null,
    dragType: null,
    offsetDays: 0,
    currentDate: null
  });
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalData, setModalData] = useState<{ name: string; category: TaskCategory }>({
    name: '',
    category: 'To Do'
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilters, setCategoryFilters] = useState<Set<TaskCategory>>(
    new Set(['To Do', 'In Progress', 'Review', 'Completed'])
  );
  const [timeFilter, setTimeFilter] = useState<string | null>(null);
  const [hoveredTask, setHoveredTask] = useState<string | null>(null);

  const calendarRef = useRef<HTMLDivElement>(null);

  // Generate calendar days
  const getDaysInMonth = (): (Date | null)[] => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const parseDate = (dateStr: string): Date => {
    return new Date(dateStr + 'T00:00:00');
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getDaysDifference = (date1: string, date2: string): number => {
    const d1 = parseDate(date1);
    const d2 = parseDate(date2);
    return Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  };

  // Date selection for creating tasks
  const handleMouseDown = (date: Date, e: React.MouseEvent) => {
    if (taskDragState.isDragging) return;
    
    const target = e.target as HTMLElement;
    if (target.closest('.task-bar')) return;
    
    const dateStr = formatDate(date);
    setDragState({
      isSelecting: true,
      startDate: dateStr,
      endDate: dateStr,
      selectedDates: [dateStr]
    });
  };

  const handleMouseEnter = (date: Date) => {
    if (!dragState.isSelecting || !dragState.startDate) return;
    
    const dateStr = formatDate(date);
    const start = parseDate(dragState.startDate);
    const end = parseDate(dateStr);
    
    const selectedDates: string[] = [];
    const [minDate, maxDate] = start <= end ? [start, end] : [end, start];
    
    for (let d = new Date(minDate); d <= maxDate; d.setDate(d.getDate() + 1)) {
      selectedDates.push(formatDate(new Date(d)));
    }
    
    setDragState(prev => ({
      ...prev,
      endDate: dateStr,
      selectedDates
    }));
  };

  const handleMouseUp = () => {
    if (dragState.isSelecting && dragState.selectedDates.length > 0) {
      setShowModal(true);
      setEditingTask(null);
      setModalData({ name: '', category: 'To Do' });
    }
  };

  // Task creation/update
  const handleSaveTask = () => {
    if (!modalData.name.trim()) return;
    
    if (editingTask) {
      // Update existing task
      setTasks(prev => prev.map(t => 
        t.id === editingTask.id 
          ? { ...t, name: modalData.name, category: modalData.category }
          : t
      ));
    } else {
      // Create new task
      if (dragState.selectedDates.length === 0) return;
      
      const sortedDates = dragState.selectedDates.sort();
      const newTask: Task = {
        id: Date.now().toString(),
        name: modalData.name,
        startDate: sortedDates[0],
        endDate: sortedDates[sortedDates.length - 1],
        category: modalData.category
      };
      
      setTasks(prev => [...prev, newTask]);
    }
    
    closeModal();
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setModalData({ name: '', category: 'To Do' });
    setDragState({
      isSelecting: false,
      startDate: null,
      endDate: null,
      selectedDates: []
    });
  };

  // Task editing modal
  const handleEditTask = (task: Task, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTask(task);
    setModalData({ name: task.name, category: task.category });
    setShowModal(true);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    closeModal();
  };

  // Task drag (move and resize)
  const handleTaskDragStart = (
    task: Task, 
    dragType: 'move' | 'resize-left' | 'resize-right',
    currentDateStr: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    
    const offsetDays = dragType === 'move' 
      ? getDaysDifference(task.startDate, currentDateStr)
      : 0;
    
    setTaskDragState({
      isDragging: true,
      taskId: task.id,
      dragType,
      offsetDays,
      currentDate: currentDateStr
    });
  };

  const handleDayDragOver = (date: Date, e: React.MouseEvent) => {
    if (!taskDragState.isDragging || !taskDragState.taskId) return;
    
    e.preventDefault();
    const dateStr = formatDate(date);
    const task = tasks.find(t => t.id === taskDragState.taskId);
    if (!task) return;

    const { dragType, offsetDays } = taskDragState;

    if (dragType === 'move') {
      const duration = getDaysDifference(task.startDate, task.endDate);
      const newStart = new Date(parseDate(dateStr));
      newStart.setDate(newStart.getDate() - offsetDays);
      const newEnd = new Date(newStart);
      newEnd.setDate(newEnd.getDate() + duration);
      
      setTasks(prev => prev.map(t => 
        t.id === task.id 
          ? { ...t, startDate: formatDate(newStart), endDate: formatDate(newEnd) }
          : t
      ));
    } else if (dragType === 'resize-left') {
      const newStart = parseDate(dateStr);
      const end = parseDate(task.endDate);
      
      if (newStart <= end) {
        setTasks(prev => prev.map(t => 
          t.id === task.id 
            ? { ...t, startDate: formatDate(newStart) }
            : t
        ));
      }
    } else if (dragType === 'resize-right') {
      const start = parseDate(task.startDate);
      const newEnd = parseDate(dateStr);
      
      if (newEnd >= start) {
        setTasks(prev => prev.map(t => 
          t.id === task.id 
            ? { ...t, endDate: formatDate(newEnd) }
            : t
        ));
      }
    }
  };

  const handleDragEnd = () => {
    setTaskDragState({
      isDragging: false,
      taskId: null,
      dragType: null,
      offsetDays: 0,
      currentDate: null
    });
  };

  // Deactivate drag-and-drop on mouse up anywhere in the document
  useEffect(() => {
    const onMouseUp = () => {
      if (taskDragState.isDragging) handleDragEnd();
    };
    window.addEventListener('mouseup', onMouseUp);
    return () => window.removeEventListener('mouseup', onMouseUp);
  }, [taskDragState.isDragging]);

  // Filtering
  const getFilteredTasks = (): Task[] => {
    let filtered = tasks.filter(task => categoryFilters.has(task.category));
    
    if (searchTerm) {
      filtered = filtered.filter(task => 
        task.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (timeFilter) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const weeks = parseInt(timeFilter);
      const futureDate = new Date(today);
      futureDate.setDate(futureDate.getDate() + weeks * 7);
      
      filtered = filtered.filter(task => {
        const taskStart = parseDate(task.startDate);
        return taskStart >= today && taskStart <= futureDate;
      });
    }
    
    return filtered;
  };

  const getTasksForDate = (date: Date): Task[] => {
    const dateStr = formatDate(date);
    return getFilteredTasks().filter(task => {
      const start = parseDate(task.startDate);
      const end = parseDate(task.endDate);
      const current = parseDate(dateStr);
      return current >= start && current <= end;
    });
  };

  const isDateInRange = (date: Date, startDate: string, endDate: string): boolean => {
    const dateStr = formatDate(date);
    return dateStr >= startDate && dateStr <= endDate;
  };

  const days = getDaysInMonth();
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const filteredTasks = getFilteredTasks();

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* Header */}
          <Header
            monthName={monthName}
            onPrev={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
            onNext={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
          />

          <div className="grid grid-cols-5 gap-6">
            {/* Calendar */}
            <div className="col-span-4">
              <CalendarGrid
                days={days}
                dragState={dragState}
                handleMouseDown={handleMouseDown}
                handleMouseEnter={handleMouseEnter}
                handleDayDragOver={handleDayDragOver}
                handleDragEnd={handleDragEnd}
                handleMouseUp={handleMouseUp}
                isToday={isToday}
                formatDate={formatDate}
                getTasksForDate={getTasksForDate}
                setHoveredTask={setHoveredTask}
                hoveredTask={hoveredTask}
                handleTaskDragStart={handleTaskDragStart}
                handleEditTask={handleEditTask}
                isTaskDragging={taskDragState.isDragging}
              />
            </div>

            {/* Filters Panel */}
            <FiltersPanel
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              categoryFilters={categoryFilters}
              setCategoryFilters={setCategoryFilters}
              timeFilter={timeFilter}
              setTimeFilter={setTimeFilter}
              filteredTasksCount={filteredTasks.length}
            />
          </div>
        </div>
      </div>

      {/* Task Modal */}
      <TaskModal
        showModal={showModal}
        closeModal={closeModal}
        editingTask={editingTask}
        modalData={modalData}
        setModalData={setModalData}
        handleSaveTask={handleSaveTask}
        handleDeleteTask={handleDeleteTask}
      />
    </div>
  );
};

export default App;