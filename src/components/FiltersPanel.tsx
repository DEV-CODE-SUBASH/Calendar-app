
import React from 'react';
import { CATEGORY_COLORS } from '../App';
import type { TaskCategory } from '../App';


type FiltersPanelProps = {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  categoryFilters: Set<TaskCategory>;
  setCategoryFilters: (filters: Set<TaskCategory>) => void;
  timeFilter: string | null;
  setTimeFilter: (filter: string | null) => void;
  filteredTasksCount: number;
};

const categories: TaskCategory[] = ['To Do', 'In Progress', 'Review', 'Completed'];

const FiltersPanel: React.FC<FiltersPanelProps> = ({
  searchTerm,
  setSearchTerm,
  categoryFilters,
  setCategoryFilters,
  timeFilter,
  setTimeFilter,
  filteredTasksCount
}) => (
  <div className="bg-gray-50 p-4 rounded-lg h-fit">
    <div className="flex items-center gap-2 mb-4">
      {/* Filter icon can be passed as child or re-imported if needed */}
      <span className="w-5 h-5 text-gray-600"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-filter"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg></span>
      <h2 className="font-semibold text-gray-800">Filters</h2>
    </div>
    {/* Search */}
    <div className="mb-4">
      <label className="block text-xs font-semibold text-gray-600 mb-1">
        Search by Name
      </label>
      <div className="relative">
        <span className="w-4 h-4 absolute left-3 top-2.5 text-gray-400"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search"><circle cx="11" cy="11" r="8"></circle><line x1="21" x2="17" y1="21" y2="17"></line></svg></span>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
      </div>
    </div>
    {/* Category Filters */}
    <div className="mb-4">
      <h3 className="text-xs font-semibold text-gray-600 mb-2">Category Filters</h3>
      <div className="space-y-2">
        {categories.map(category => {
          const colors = CATEGORY_COLORS[category];
          return (
            <label key={category} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={categoryFilters.has(category)}
                onChange={(e) => {
                  const newFilters = new Set(categoryFilters);
                  if (e.target.checked) {
                    newFilters.add(category);
                  } else {
                    newFilters.delete(category);
                  }
                  setCategoryFilters(newFilters);
                }}
                className="w-4 h-4 text-blue-600"
              />
              <span className={`w-4 h-4 rounded ${colors.bg}`} />
              <span className="text-sm text-gray-700 group-hover:text-gray-900">{category}</span>
            </label>
          );
        })}
      </div>
    </div>
    {/* Time Filters */}
    <div>
      <h3 className="text-xs font-semibold text-gray-600 mb-2">Time-Based Filters</h3>
      <div className="space-y-2">
        {[
          { value: null, label: 'All tasks' },
          { value: '1', label: 'Within 1 week' },
          { value: '2', label: 'Within 2 weeks' },
          { value: '3', label: 'Within 3 weeks' }
        ].map(option => (
          <label key={option.label} className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="timeFilter"
              checked={timeFilter === option.value}
              onChange={() => setTimeFilter(option.value)}
              className="w-4 h-4 text-blue-600"
            />
            <span className="text-sm text-gray-700 group-hover:text-gray-900">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
    {/* Task Count */}
    <div className="mt-4 pt-4 border-t border-gray-300">
      <p className="text-sm text-gray-600">
        <span className="font-semibold">{filteredTasksCount}</span> task{filteredTasksCount !== 1 ? 's' : ''} shown
      </p>
    </div>
  </div>
);

export default FiltersPanel;
