/**
 * Event types for categorization
 */
export type EventType = 
  | "wedding" 
  | "beach" 
  | "birthday" 
  | "corporate" 
  | "graduation" 
  | "holiday" 
  | "portrait" 
  | "other";

export const EVENT_LABELS: Record<EventType, string> = {
  wedding: "Wedding",
  beach: "Beach",
  birthday: "Birthday",
  corporate: "Corporate",
  graduation: "Graduation",
  holiday: "Holiday",
  portrait: "Portrait",
  other: "Other",
};

export const EVENT_COLORS: Record<EventType, string> = {
  wedding: "bg-pink-100 text-pink-700 border-pink-200",
  beach: "bg-cyan-100 text-cyan-700 border-cyan-200",
  birthday: "bg-amber-100 text-amber-700 border-amber-200",
  corporate: "bg-slate-100 text-slate-700 border-slate-200",
  graduation: "bg-indigo-100 text-indigo-700 border-indigo-200",
  holiday: "bg-red-100 text-red-700 border-red-200",
  portrait: "bg-violet-100 text-violet-700 border-violet-200",
  other: "bg-gray-100 text-gray-700 border-gray-200",
};

