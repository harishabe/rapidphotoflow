import { useState } from "react";
import {
  Users,
  MapPin,
  Calendar,
  X,
  ChevronDown,
  Search,
  Filter,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/lib/ui/button";
import { Input } from "@/lib/ui/input";
import { Badge } from "@/lib/ui/badge";
import { Checkbox } from "@/lib/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/lib/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/lib/ui/collapsible";
import { ScrollArea } from "@/lib/ui/scroll-area";
import type {
  PhotoFilters as PhotoFiltersType,
  EventType,
  PersonFilterOption,
  LocationFilterOption,
  EventFilterOption,
} from "../model/photo.model";
import type { PhotoFiltersProps } from "../model/component/photo-component.types";
import { EVENT_LABELS, EVENT_COLORS } from "../enum/EventType";

export function PhotoFilters({
  onFiltersChange: (filters: PhotoFiltersType) => void;
  filterOptions?: {
    people: PersonFilterOption[];
    locations: LocationFilterOption[];
    events: EventFilterOption[];
  };
  isLoading?: boolean;
}

export function PhotoFilters({
  filters,
  onFiltersChange,
  filterOptions,
  isLoading = false,
}: PhotoFiltersProps) {
  const [peopleSearch, setPeopleSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");

  const activeFilterCount =
    filters.people.length +
    filters.locations.length +
    filters.events.length +
    (filters.searchQuery ? 1 : 0);

  const updateFilter = <K extends keyof PhotoFiltersType>(
    key: K,
    value: PhotoFiltersType[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = <T extends string>(
    key: "people" | "locations" | "events",
    value: T
  ) => {
    const currentArray = filters[key] as T[];
    const newArray = currentArray.includes(value)
      ? currentArray.filter((v) => v !== value)
      : [...currentArray, value];
    updateFilter(key, newArray as PhotoFiltersType[typeof key]);
  };

  const clearAllFilters = () => {
    onFiltersChange({
      people: [],
      locations: [],
      events: [],
      status: [],
      searchQuery: "",
    });
  };

  const filteredPeople = filterOptions?.people.filter((p) =>
    p.label.toLowerCase().includes(peopleSearch.toLowerCase())
  );

  const filteredLocations = filterOptions?.locations.filter((l) =>
    l.label.toLowerCase().includes(locationSearch.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Search photos by name, tag, or person..."
          value={filters.searchQuery || ""}
          onChange={(e) => updateFilter("searchQuery", e.target.value)}
          className="pl-10 h-11 bg-gray-50 border-gray-200 focus:bg-white"
        />
      </div>

      {/* Filter Buttons Row */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* People Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-10 gap-2",
                filters.people.length > 0 &&
                  "bg-violet-50 border-violet-200 text-violet-700"
              )}
            >
              <Users className="w-4 h-4" />
              People
              {filters.people.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 bg-violet-100 text-violet-700 hover:bg-violet-100"
                >
                  {filters.people.length}
                </Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-1" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0" align="start">
            <div className="p-3 border-b">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search people..."
                  value={peopleSearch}
                  onChange={(e) => setPeopleSearch(e.target.value)}
                  className="pl-8 h-9"
                />
              </div>
            </div>
            <ScrollArea className="h-64">
              <div className="p-2 space-y-1">
                {filteredPeople?.map((person) => (
                  <label
                    key={person.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <Checkbox
                      checked={filters.people.includes(person.id)}
                      onCheckedChange={() => toggleArrayFilter("people", person.id)}
                    />
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {person.thumbnailUrl ? (
                        <img
                          src={person.thumbnailUrl}
                          alt={person.label}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-violet-600">
                            {person.label.charAt(0)}
                          </span>
                        </div>
                      )}
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {person.label}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">{person.count}</span>
                  </label>
                ))}
                {filteredPeople?.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No people found
                  </p>
                )}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>

        {/* Locations Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-10 gap-2",
                filters.locations.length > 0 &&
                  "bg-cyan-50 border-cyan-200 text-cyan-700"
              )}
            >
              <MapPin className="w-4 h-4" />
              Locations
              {filters.locations.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 bg-cyan-100 text-cyan-700 hover:bg-cyan-100"
                >
                  {filters.locations.length}
                </Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-1" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0" align="start">
            <div className="p-3 border-b">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Search locations..."
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  className="pl-8 h-9"
                />
              </div>
            </div>
            <ScrollArea className="h-64">
              <div className="p-2 space-y-1">
                {filteredLocations?.map((location) => (
                  <label
                    key={location.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                  >
                    <Checkbox
                      checked={filters.locations.includes(location.id)}
                      onCheckedChange={() =>
                        toggleArrayFilter("locations", location.id)
                      }
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className="text-sm font-medium text-gray-700 truncate">
                        {location.label}
                      </span>
                      {location.city && (
                        <span className="text-xs text-gray-400">
                          {location.city}
                          {location.country && `, ${location.country}`}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">{location.count}</span>
                  </label>
                ))}
                {filteredLocations?.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    No locations found
                  </p>
                )}
              </div>
            </ScrollArea>
          </PopoverContent>
        </Popover>

        {/* Events Filter */}
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "h-10 gap-2",
                filters.events.length > 0 &&
                  "bg-amber-50 border-amber-200 text-amber-700"
              )}
            >
              <Calendar className="w-4 h-4" />
              Events
              {filters.events.length > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1 bg-amber-100 text-amber-700 hover:bg-amber-100"
                >
                  {filters.events.length}
                </Badge>
              )}
              <ChevronDown className="w-4 h-4 ml-1" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-0" align="start">
            <div className="p-3 border-b">
              <h4 className="font-medium text-gray-900">Event Types</h4>
              <p className="text-xs text-gray-500">
                Filter photos by event category
              </p>
            </div>
            <div className="p-2 space-y-1">
              {filterOptions?.events.map((event) => (
                <label
                  key={event.type}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 cursor-pointer"
                >
                  <Checkbox
                    checked={filters.events.includes(event.type)}
                    onCheckedChange={() => toggleArrayFilter("events", event.type)}
                  />
                  <Badge
                    variant="outline"
                    className={cn("text-xs", EVENT_COLORS[event.type])}
                  >
                    {EVENT_LABELS[event.type]}
                  </Badge>
                  <span className="text-xs text-gray-400 ml-auto">
                    {event.count}
                  </span>
                </label>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        {/* Clear Filters */}
        {activeFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="h-10 text-gray-500 hover:text-gray-700"
          >
            <X className="w-4 h-4 mr-1" />
            Clear all ({activeFilterCount})
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {activeFilterCount > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm text-gray-500">Active:</span>
          {filters.people.map((personId) => {
            const person = filterOptions?.people.find((p) => p.id === personId);
            return (
              <Badge
                key={personId}
                variant="secondary"
                className="bg-violet-100 text-violet-700 gap-1 pr-1"
              >
                <Users className="w-3 h-3" />
                {person?.label || personId}
                <button
                  onClick={() => toggleArrayFilter("people", personId)}
                  className="ml-1 p-0.5 rounded hover:bg-violet-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            );
          })}
          {filters.locations.map((locationId) => {
            const location = filterOptions?.locations.find(
              (l) => l.id === locationId
            );
            return (
              <Badge
                key={locationId}
                variant="secondary"
                className="bg-cyan-100 text-cyan-700 gap-1 pr-1"
              >
                <MapPin className="w-3 h-3" />
                {location?.label || locationId}
                <button
                  onClick={() => toggleArrayFilter("locations", locationId)}
                  className="ml-1 p-0.5 rounded hover:bg-cyan-200"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            );
          })}
          {filters.events.map((eventType) => (
            <Badge
              key={eventType}
              variant="secondary"
              className={cn("gap-1 pr-1", EVENT_COLORS[eventType])}
            >
              {EVENT_LABELS[eventType]}
              <button
                onClick={() => toggleArrayFilter("events", eventType)}
                className="ml-1 p-0.5 rounded hover:bg-black/10"
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

