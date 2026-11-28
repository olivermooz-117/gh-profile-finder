"use client";

export default function SearchHistory({
  items,
  onPick,
  onClear,
}: {
  items: string[];
  onPick: (name: string) => void;
  onClear: () => void;
}) {
  if (items.length === 0) return null;

  return (
    <div className="flex w-full max-w-xl flex-wrap items-center gap-2 text-sm">
      <span className="text-gray-500 dark:text-gray-400">Recent:</span>
      {items.map((name) => (
        <button
          key={name}
          onClick={() => onPick(name)}
          className="rounded-full border border-gray-300 px-3 py-1 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-800"
        >
          {name}
        </button>
      ))}
      <button
        onClick={onClear}
        className="ml-auto text-gray-500 hover:underline dark:text-gray-400"
      >
        Clear
      </button>
    </div>
  );
}
