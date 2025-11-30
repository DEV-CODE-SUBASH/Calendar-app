import React from 'react';

interface HeaderProps {
  monthName: string;
  onPrev: () => void;
  onNext: () => void;
}

const Header: React.FC<HeaderProps> = ({ monthName, onPrev, onNext }) => (
  <div className="flex items-center justify-between mb-6">
    <div className="flex items-center gap-3">
      {/* Calendar icon is imported in App.tsx, so pass as child or re-import if needed */}
      <span className="w-8 h-8 text-blue-600"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg></span>
      <h1 className="text-3xl font-bold text-gray-800">Task Planner</h1>
    </div>
    <div className="flex items-center gap-4">
      <button
        onClick={onPrev}
        className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
      >
        Previous
      </button>
      <span className="text-xl font-semibold min-w-[200px] text-center">{monthName}</span>
      <button
        onClick={onNext}
        className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
      >
        Next
      </button>
    </div>
  </div>
);

export default Header;
