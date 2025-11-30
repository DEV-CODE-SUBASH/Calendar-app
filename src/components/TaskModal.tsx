

import React from 'react';
import { X } from 'lucide-react';
import type { Task, TaskCategory } from '../App';


type TaskModalProps = {
  showModal: boolean;
  closeModal: () => void;
  editingTask: Task | null;
  modalData: { name: string; category: TaskCategory };
  setModalData: (data: { name: string; category: TaskCategory }) => void;
  handleSaveTask: () => void;
  handleDeleteTask: (id: string) => void;
};

const TaskModal: React.FC<TaskModalProps> = ({
  showModal,
  closeModal,
  editingTask,
  modalData,
  setModalData,
  handleSaveTask,
  handleDeleteTask
}) => {
  if (!showModal) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">
            {editingTask ? 'Edit Task' : 'Create Task'}
          </h2>
          <button
            onClick={closeModal}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Name *
            </label>
            <input
              type="text"
              value={modalData.name}
              onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter task name"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveTask();
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              value={modalData.category}
              onChange={(e) => setModalData({ ...modalData, category: e.target.value as TaskCategory })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            {editingTask && (
              <button
                onClick={() => handleDeleteTask(editingTask.id)}
                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            )}
            <button
              onClick={closeModal}
              className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveTask}
              disabled={!modalData.name.trim()}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {editingTask ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
