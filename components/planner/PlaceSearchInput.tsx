"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { usePlaceSearch } from "@/lib/hooks/use-place-search";
import type { GeocodedPlace } from "@/lib/types";

interface PlaceSearchInputProps {
  value: GeocodedPlace | null;
  onSelect: (place: GeocodedPlace) => void;
  onClear: () => void;
  placeholder: string;
}

export function PlaceSearchInput({
  value,
  onSelect,
  onClear,
  placeholder,
}: PlaceSearchInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const { results, loading, search, select, clear } = usePlaceSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      setInputValue(value.formattedAddress || value.name);
      setIsOpen(false);
    }
  }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleInput = (val: string) => {
    setInputValue(val);
    setIsOpen(true);
    search(val);
  };

  const handleSelect = async (placeId: string) => {
    try {
      const place = await select(placeId);
      onSelect(place);
      setInputValue(place.formattedAddress || place.name);
      setIsOpen(false);
    } catch {
      // geocode failed
    }
  };

  const handleClear = () => {
    setInputValue("");
    onClear();
    clear();
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => inputValue.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg bg-[var(--input-bg)] pl-3 pr-8 text-[14px] text-[var(--text)] placeholder:text-[var(--text-hint)] focus:outline-none focus:ring-2 focus:ring-[var(--blue)]"
        />
        {inputValue ? (
          <button
            onClick={handleClear}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-hint)] hover:text-[var(--text-sec)]"
          >
            <X size={16} />
          </button>
        ) : (
          <Search
            size={16}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-hint)]"
          />
        )}
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-[240px] overflow-y-auto rounded-lg bg-white shadow-md">
          {results.map((r) => (
            <button
              key={r.placeId}
              onClick={() => handleSelect(r.placeId)}
              className="flex w-full flex-col px-3 py-2.5 text-left hover:bg-[var(--bg-surface)]"
            >
              <span className="text-[13px] font-medium text-[var(--text)]">
                {r.mainText}
              </span>
              <span className="text-[12px] text-[var(--text-sec)]">
                {r.secondaryText}
              </span>
            </button>
          ))}
        </div>
      )}

      {isOpen && loading && results.length === 0 && (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 rounded-lg bg-white p-3 text-center text-[12px] text-[var(--text-hint)] shadow-md">
          Searching...
        </div>
      )}
    </div>
  );
}
