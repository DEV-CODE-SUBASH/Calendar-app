
import React from 'react';
import { CATEGORY_COLORS } from '../App';
import type { Task, TaskCategory } from '../App';


type CalendarGridProps = {
  days: (Date | null)[];
  dragState: any;
  handleMouseDown: (date: Date, e: React.MouseEvent) => void;
  handleMouseEnter: (date: Date) => void;
  handleDayDragOver: (date: Date, e: React.MouseEvent) => void;
  handleDragEnd: () => void;
  isToday: (date: Date) => boolean;
  handleMouseUp: (e: React.MouseEvent) => void;
  formatDate: (date: Date) => string;
  getTasksForDate: (date: Date) => Task[];
  setHoveredTask: (id: string | null) => void;
  hoveredTask: string | null;
  handleTaskDragStart: (task: Task, dragType: 'move' | 'resize-left' | 'resize-right', currentDateStr: string, e: React.MouseEvent) => void;
  handleEditTask: (task: Task, e: React.MouseEvent) => void;
  isTaskDragging: boolean;
};

const CalendarGrid: React.FC<CalendarGridProps> = ({
  days,
  dragState,
  handleMouseDown,
  handleMouseEnter,
  handleDayDragOver,
  handleDragEnd,
  handleMouseUp,
  isToday,
  formatDate,
  getTasksForDate,
  setHoveredTask,
  hoveredTask,
  handleTaskDragStart,
  handleEditTask,
  isTaskDragging
}) => (
  <>
    {/* Weekday headers */}
    <div className="grid grid-cols-7 gap-1 mb-2">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
        <div key={day} className="text-center font-semibold text-gray-600 py-2">
          {day}
        </div>
      ))}
    </div>
    {/* Calendar grid */}
    <div
      className="grid grid-cols-7 gap-1 border border-gray-200 rounded bg-white"
      onMouseUp={handleMouseUp}
    >
      {days.map((day, idx) => {
        if (!day) {
          return <div key={`empty-${idx}`} className="h-28 bg-gray-50" />;
        }
        const dateStr = formatDate(day);
        const isSelected = dragState.selectedDates.includes(dateStr);
        const dayTasks = getTasksForDate(day);
        return (
          <div
            key={dateStr}
            className={`h-28 border border-gray-200 p-1 cursor-pointer transition-all relative ${
              isSelected ? 'bg-blue-100 border-blue-400' : 'bg-white hover:bg-gray-50'
            } ${isToday(day) ? 'ring-2 ring-blue-500 ring-inset' : ''}`}
            onMouseDown={(e) => handleMouseDown(day, e)}
            onMouseEnter={() => handleMouseEnter(day)}
            onMouseOver={isTaskDragging ? (e) => handleDayDragOver(day, e) : undefined}
          >
            <div className="text-sm font-semibold text-gray-700 mb-1">
              {day.getDate()}
            </div>
            <div className="space-y-0.5 overflow-hidden">
              {dayTasks.map(task => {
                const isStart = task.startDate === dateStr;
                const isEnd = task.endDate === dateStr;
                const colors = CATEGORY_COLORS[task.category as TaskCategory];
                return (
                  <div
                    key={task.id}
                    className={`task-bar ${colors.bg} ${colors.border} text-white text-xs px-2 py-1 rounded cursor-move truncate border-l-4 relative group transition-all ${colors.hover}`}
                    onMouseDown={(e) => handleTaskDragStart(task, 'move', dateStr, e)}
                    onMouseEnter={() => setHoveredTask(task.id)}
                    onMouseLeave={() => setHoveredTask(null)}
                    onDoubleClick={(e) => handleEditTask(task, e)}
                    title={`${task.name} (Double-click to edit)`}
                  >
                    <span className="font-medium">{task.name}</span>
                    {isStart && (
                      <div
                        className="absolute left-0 top-0 bottom-0 w-2 bg-white bg-opacity-30 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity"
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          handleTaskDragStart(task, 'resize-left', dateStr, e);
                        }}
                        title="Drag to adjust start date"
                      />
                    )}
                    {isEnd && (
                      <div
                        className="absolute right-0 top-0 bottom-0 w-2 bg-white bg-opacity-30 cursor-ew-resize opacity-0 group-hover:opacity-100 transition-opacity"
                        onMouseDown={(e) => {
                          e.stopPropagation();
                          handleTaskDragStart(task, 'resize-right', dateStr, e);
                        }}
                        title="Drag to adjust end date"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  </>
);

export default CalendarGrid;
