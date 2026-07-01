import type { MouseEvent as ReactMouseEvent } from "react";
import { memo, useCallback, useState, useRef, useEffect } from "react";
import { Check, Plus, ChevronDown, FolderPlus } from "lucide-react";
import { useSelectedProfiles } from "@/store/useSelectedProfiles";
import type { Influencer } from "@/types/influencer";
import { getDisplayUsername } from "@/utils/dataHelpers";

interface AddProfileButtonProps {
  profile: Influencer;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "px-2 py-1.5 text-xs",
  md: "px-3.5 py-2 text-sm",
  lg: "px-4.5 py-2.5 text-base",
};

export const AddProfileButton = memo(function AddProfileButton({
  profile,
  size = "md",
  className = "",
}: AddProfileButtonProps) {
  const lists = useSelectedProfiles((state) => state.lists);
  const activeListId = useSelectedProfiles((state) => state.activeListId);
  const addProfileToList = useSelectedProfiles((state) => state.addProfileToList);
  const removeProfileFromList = useSelectedProfiles((state) => state.removeProfileFromList);
  const isProfileInList = useSelectedProfiles((state) => state.isProfileInList);
  const createList = useSelectedProfiles((state) => state.createList);

  const selectedInActive = isProfileInList(activeListId, profile.user_id);
  const displayUsername = getDisplayUsername(profile);
  
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [showCreateInput, setShowCreateInput] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = useCallback((event: ReactMouseEvent) => {
    event.stopPropagation();
    setDropdownOpen((prev) => !prev);
  }, []);

  const handleActiveToggle = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      if (selectedInActive) {
        removeProfileFromList(activeListId, profile.user_id);
      } else {
        addProfileToList(activeListId, profile);
      }
    },
    [selectedInActive, activeListId, profile, addProfileToList, removeProfileFromList]
  );

  const handleListToggle = useCallback(
    (listId: string, event: ReactMouseEvent) => {
      event.stopPropagation();
      const inList = isProfileInList(listId, profile.user_id);
      if (inList) {
        removeProfileFromList(listId, profile.user_id);
      } else {
        addProfileToList(listId, profile);
      }
    },
    [profile, isProfileInList, addProfileToList, removeProfileFromList]
  );

  const handleCreateList = useCallback(
    (event: ReactMouseEvent) => {
      event.stopPropagation();
      const trimmed = newListName.trim();
      if (trimmed) {
        createList(trimmed);
        setNewListName("");
        setShowCreateInput(false);
      }
    },
    [newListName, createList]
  );

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
        setShowCreateInput(false);
      }
    }
    // Cast to document click handler
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div ref={dropdownRef} className={`relative inline-flex items-stretch rounded-xl shadow-sm ${className}`}>
      {/* Main Action Button */}
      <button
        type="button"
        aria-label={
          selectedInActive
            ? `Remove ${displayUsername} from active list`
            : `Add ${displayUsername} to active list`
        }
        aria-pressed={selectedInActive}
        onClick={handleActiveToggle}
        className={[
          "inline-flex items-center justify-center gap-1.5 rounded-l-xl font-bold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer",
          selectedInActive
            ? "bg-green-600 dark:bg-green-600 hover:bg-green-700 dark:hover:bg-green-700 text-white"
            : "bg-blue-600 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-700 text-white",
          sizeClasses[size],
          "flex-1 border-r border-black/10"
        ].join(" ")}
      >
        {selectedInActive ? (
          <Check size={14} strokeWidth={3} aria-hidden="true" />
        ) : (
          <Plus size={14} strokeWidth={3} aria-hidden="true" />
        )}
        <span>{selectedInActive ? "Added" : "Add"}</span>
      </button>

      {/* Dropdown Menu Trigger Button */}
      <button
        type="button"
        onClick={toggleDropdown}
        aria-label="Manage campaign lists"
        className={[
          "inline-flex items-center justify-center rounded-r-xl transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 px-2.5 cursor-pointer",
          selectedInActive
            ? "bg-green-600 dark:bg-green-600 hover:bg-green-700 dark:hover:bg-green-700 text-white"
            : "bg-blue-600 dark:bg-blue-600 hover:bg-blue-700 dark:hover:bg-blue-700 text-white",
        ].join(" ")}
      >
        <ChevronDown size={13} className={`transition-transform duration-300 ${dropdownOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Sleek Custom Lists Dropdown */}
      {dropdownOpen && (
        <div className="absolute right-0 top-full z-40 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in slide-in-from-top-1 duration-200">
          <div className="mb-1 px-2 py-0.5 text-left">
            <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 dark:text-slate-500">
              Add to Campaigns
            </span>
          </div>

          {/* List options */}
          <div className="max-h-40 overflow-y-auto space-y-0.5">
            {lists.map((list) => {
              const inThisList = isProfileInList(list.id, profile.user_id);
              return (
                <button
                  key={list.id}
                  type="button"
                  onClick={(e) => handleListToggle(list.id, e)}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80 transition cursor-pointer"
                >
                  <span className="truncate pr-2">{list.name}</span>
                  {inThisList ? (
                    <Check size={14} className="text-green-600 dark:text-green-400 flex-none" strokeWidth={3} />
                  ) : (
                    <span className="h-3.5 w-3.5 rounded border border-slate-300 dark:border-slate-700 flex-none"></span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>

          {/* Create new list input inside dropdown */}
          {showCreateInput ? (
            <div className="p-1 space-y-1.5" onClick={(e) => e.stopPropagation()}>
              <input
                type="text"
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="New list name..."
                className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-[11px] text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={handleCreateList}
                  className="flex-1 rounded bg-blue-600 py-1 text-[10px] font-bold text-white hover:bg-blue-700 transition cursor-pointer"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateInput(false)}
                  className="flex-1 rounded bg-slate-100 dark:bg-slate-800 py-1 text-[10px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowCreateInput(true);
              }}
              className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30 transition cursor-pointer"
            >
              <FolderPlus size={13} />
              <span>Create new list</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
});
