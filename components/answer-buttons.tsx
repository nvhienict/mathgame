"use client";

import { cn } from "@/lib/utils";

const colorClasses = [
  "bg-[#FF8BA7] hover:bg-[#ff799a]",
  "bg-[#54C6EB] hover:bg-[#43bbdf]",
  "bg-[#63E6BE] hover:bg-[#52d6ad]",
  "bg-[#FFB84D] hover:bg-[#f2ab41]"
];

export function AnswerButtons({
  options,
  selectedIndex,
  disabled,
  onSelect,
  revealCorrectIndex
}: {
  options: string[];
  selectedIndex?: number;
  disabled?: boolean;
  onSelect: (index: number) => void;
  revealCorrectIndex?: number;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {options.map((option, index) => {
        const isSelected = selectedIndex === index;
        const isCorrect = revealCorrectIndex === index;
        const showReveal = typeof revealCorrectIndex === "number";

        return (
          <button
            key={`${option}-${index}`}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(index)}
            className={cn(
              "min-h-[92px] rounded-[1.75rem] px-5 py-4 text-left text-xl font-bold text-white shadow-bubble transition-transform duration-150",
              !disabled && "active:scale-[0.98]",
              colorClasses[index],
              disabled && "cursor-not-allowed opacity-80",
              isSelected && "ring-4 ring-white ring-offset-4 ring-offset-transparent",
              showReveal && isCorrect && "border-4 border-white"
            )}
          >
            <span className="mb-2 inline-flex rounded-full bg-white/25 px-3 py-1 text-sm font-black uppercase tracking-[0.2em]">
              {String.fromCharCode(65 + index)}
            </span>
            <div>{option}</div>
          </button>
        );
      })}
    </div>
  );
}
