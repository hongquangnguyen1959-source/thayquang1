import React from 'react';
import { useCredits } from '../contexts/CreditContext';
import { Coins } from 'lucide-react';

const CreditBalance: React.FC = () => {
  const { credits } = useCredits();

  return (
    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-full shadow-sm">
      <Coins className="w-5 h-5 text-amber-500" />
      <span className="font-bold text-amber-900">{credits}</span>
      <span className="text-amber-700 text-sm">Credits</span>
    </div>
  );
};

export default CreditBalance;
