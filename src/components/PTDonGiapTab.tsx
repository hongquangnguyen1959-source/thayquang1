import React, { Component, ReactNode } from "react";
import { Compass, RotateCcw, AlertTriangle } from "lucide-react";
import { Compass24 } from "./Compass24";

interface Props {
  onRequireApiKey?: () => void;
}

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class LocalErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("LocalErrorBoundary in PTDonGiapTab:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-6 bg-amber-50/50 border border-amber-800/20 rounded-2xl gap-3 text-center max-w-md my-8">
          <AlertTriangle className="w-8 h-8 text-amber-600" />
          <p className="text-sm font-semibold text-amber-900">
            Có lỗi xảy ra khi hiển thị La Bàn Phong Thủy.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="flex items-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tải lại La Bàn
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function PTDonGiapTab({ onRequireApiKey }: Props) {
  return (
    <div className="flex flex-col w-full max-w-7xl mx-auto gap-4 animate-in fade-in duration-700">
      <div className="bg-[#faf6ee] rounded-3xl p-3 sm:p-5 shadow-lg border-2 border-amber-800/15 flex flex-col sm:flex-row justify-between items-center gap-4 relative">
        <div className="flex items-center gap-4 relative z-10 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-2xl bg-amber-800/5 border-2 border-amber-800/15 flex items-center justify-center shrink-0 shadow-inner">
            <Compass className="w-7 h-7 text-amber-800 animate-spin-slow" style={{ animationDuration: '20s' }} />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl md:text-2xl font-black text-amber-950 tracking-tight leading-tight uppercase font-serif">
              Phong thủy kỳ môn độn giáp
            </h2>
            <p className="text-amber-800/60 text-[10px] sm:text-xs flex items-center gap-2 mt-0.5 truncate uppercase tracking-widest font-black">
              Vận dụng Kỳ Môn Độn Giáp tầm cát tránh hung, quy hoạch cát địa
            </p>
          </div>
        </div>
      </div>

      <div className="w-full flex justify-center items-center mb-2">
        <div className="w-full max-w-2xl bg-transparent sm:bg-amber-50/10 border-0 sm:border border-amber-800/5 p-0 sm:p-4 rounded-none sm:rounded-3xl flex flex-col items-center">
          <LocalErrorBoundary>
            <Compass24 
              defaultActiveCompassIndex={0} 
              hideOuterRing={false} 
              hideOuterRingBorder={false}
              redOuterRingBorder={true} 
              compactCenterSquare={true} 
            />
          </LocalErrorBoundary>
        </div>
      </div>
    </div>
  );
}

export { PTDonGiapTab };
