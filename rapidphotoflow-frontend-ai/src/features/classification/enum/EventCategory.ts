/**
 * Event categories enum
 */

export const EVENT_CATEGORIES = [
  'birthday',
  'wedding',
  'vacation',
  'party',
  'office_event',
  'travel',
  'family',
  'sports',
  'concert',
  'graduation',
  'holiday',
  'outdoor',
  'food',
  'portrait',
  'landscape',
  'other',
] as const;

export type EventCategory = typeof EVENT_CATEGORIES[number];

// Category display info
export const CATEGORY_INFO: Record<EventCategory, { label: string; emoji: string; color: string }> = {
  birthday: { label: 'Birthday', emoji: '🎂', color: 'bg-pink-100 text-pink-700' },
  wedding: { label: 'Wedding', emoji: '💒', color: 'bg-purple-100 text-purple-700' },
  vacation: { label: 'Vacation', emoji: '🏖️', color: 'bg-cyan-100 text-cyan-700' },
  party: { label: 'Party', emoji: '🎉', color: 'bg-yellow-100 text-yellow-700' },
  office_event: { label: 'Office Event', emoji: '💼', color: 'bg-slate-100 text-slate-700' },
  travel: { label: 'Travel', emoji: '✈️', color: 'bg-blue-100 text-blue-700' },
  family: { label: 'Family', emoji: '👨‍👩‍👧‍👦', color: 'bg-orange-100 text-orange-700' },
  sports: { label: 'Sports', emoji: '⚽', color: 'bg-green-100 text-green-700' },
  concert: { label: 'Concert', emoji: '🎵', color: 'bg-violet-100 text-violet-700' },
  graduation: { label: 'Graduation', emoji: '🎓', color: 'bg-indigo-100 text-indigo-700' },
  holiday: { label: 'Holiday', emoji: '🎄', color: 'bg-red-100 text-red-700' },
  outdoor: { label: 'Outdoor', emoji: '🌲', color: 'bg-emerald-100 text-emerald-700' },
  food: { label: 'Food', emoji: '🍕', color: 'bg-amber-100 text-amber-700' },
  portrait: { label: 'Portrait', emoji: '📷', color: 'bg-rose-100 text-rose-700' },
  landscape: { label: 'Landscape', emoji: '🏔️', color: 'bg-teal-100 text-teal-700' },
  other: { label: 'Other', emoji: '📁', color: 'bg-gray-100 text-gray-700' },
};

