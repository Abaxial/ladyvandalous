"use client";

import { ReactNode } from "react";

interface PreviewFrameProps {
  children: ReactNode;
  mode: "desktop" | "mobile";
}

export default function PreviewFrame({ children, mode }: PreviewFrameProps) {
  const width = mode === "mobile" ? "375px" : "100%";

  return (
    <div className="flex justify-center bg-gray-100 rounded-lg p-4 overflow-auto">
      <div
        className={`bg-white rounded-lg overflow-hidden shadow-lg transition-all duration-300 ${
          mode === "mobile" ? "border-8 border-gray-800 rounded-[30px]" : ""
        }`}
        style={{ width }}
      >
        {mode === "mobile" && (
          <div className="bg-gray-800 px-4 py-2 flex items-center justify-between">
            <div className="w-16 h-4 bg-gray-700 rounded-full" />
            <div className="w-12 h-4 bg-gray-700 rounded-full" />
          </div>
        )}
        <div className={mode === "mobile" ? "min-h-[500px]" : ""}>
          {children}
        </div>
      </div>
    </div>
  );
}
