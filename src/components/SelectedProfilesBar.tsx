import { memo, useCallback, useState, useRef, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  Trash2,
  UserRoundCheck,
  X,
  Plus,
  FolderEdit,
  FolderMinus,
  Download,
  Users,
  TrendingUp,
} from "lucide-react";
import { FALLBACK_AVATAR, handleImageFallback } from "@/constants/images";
import { useSelectedProfiles } from "@/store/useSelectedProfiles";
import type { Influencer } from "@/types/influencer";
import { getDisplayUsername, getPlatformLabel } from "@/utils/dataHelpers";
import { formatFollowers } from "@/utils/formatters";

interface SelectedProfileChipProps {
  profile: Influencer;
  onRemove: (profileId: string) => void;
}

const SelectedProfileChip = memo(function SelectedProfileChip({
  profile,
  onRemove,
}: SelectedProfileChipProps) {
  const displayUsername = getDisplayUsername(profile);
  const platform = profile.platform ?? "all";

  const handleRemove = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onRemove(profile.user_id);
  }, [onRemove, profile.user_id]);

  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 pl-1.5 pr-1 py-1 text-xs text-slate-800 dark:text-slate-200 border border-slate-200/50 dark:border-slate-700/50 flex-none animate-scale">
      <Link
        to={`/profile/${encodeURIComponent(displayUsername)}?platform=${platform}`}
        className="inline-flex min-w-0 items-center gap-1.5 rounded-full focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500"
        aria-label={`Open ${profile.fullname} profile`}
      >
        <img
          src={profile.picture || FALLBACK_AVATAR}
          alt={`${profile.fullname} avatar`}
          onError={handleImageFallback}
          loading="lazy"
          className="h-5 w-5 flex-none rounded-full object-cover ring-1 ring-white dark:ring-slate-900"
        />
        <span className="min-w-0 truncate font-semibold max-w-[80px] sm:max-w-[120px]">
          {profile.fullname}
        </span>
        <span className="hidden text-[9px] font-bold text-slate-400 dark:text-slate-500 sm:inline uppercase">
          {getPlatformLabel(platform).substring(0, 3)}
        </span>
      </Link>
      <button
        type="button"
        onClick={handleRemove}
        aria-label={`Remove ${profile.fullname} from selected profiles`}
        className="inline-flex h-4 w-4 flex-none items-center justify-center rounded-full text-slate-400 hover:bg-white dark:hover:bg-slate-700 hover:text-red-600 transition cursor-pointer"
      >
        <X size={10} aria-hidden="true" />
      </button>
    </span>
  );
});

export const SelectedProfilesBar = memo(function SelectedProfilesBar() {
  const lists = useSelectedProfiles((state) => state.lists);
  const activeListId = useSelectedProfiles((state) => state.activeListId);
  const selectedProfiles = useSelectedProfiles((state) => state.selectedProfiles);
  
  const removeProfile = useSelectedProfiles((state) => state.removeProfile);
  const clearAll = useSelectedProfiles((state) => state.clearAll);
  const createList = useSelectedProfiles((state) => state.createList);
  const deleteList = useSelectedProfiles((state) => state.deleteList);
  const renameList = useSelectedProfiles((state) => state.renameList);
  const setActiveList = useSelectedProfiles((state) => state.setActiveList);

  const [expanded, setExpanded] = useState(false);
  const [listSelectOpen, setListSelectOpen] = useState(false);
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [isRenaming, setIsRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const activeList = lists.find((l) => l.id === activeListId) || lists[0];

  const handleToggleExpanded = useCallback(() => {
    setExpanded((current) => !current);
  }, []);

  const handleClearAll = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Clear all profiles from "${activeList.name}"?`)) {
      clearAll();
    }
  }, [clearAll, activeList.name]);

  const handleCreateList = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const name = newListName.trim();
    if (name) {
      createList(name);
      setNewListName("");
      setShowCreateInput(false);
    }
  }, [newListName, createList]);

  const handleDeleteActiveList = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (lists.length <= 1) {
      alert("You must keep at least one campaign list.");
      return;
    }
    if (confirm(`Are you sure you want to delete the list "${activeList.name}"?`)) {
      deleteList(activeListId);
    }
  }, [lists.length, activeList.name, deleteList, activeListId]);

  const handleRenameActiveList = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const name = renameValue.trim();
    if (name) {
      renameList(activeListId, name);
      setIsRenaming(false);
    }
  }, [renameValue, renameList, activeListId]);

  // Download Campaign as CSV
  const handleExportCSV = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedProfiles.length === 0) return;
    
    const headers = ["Username", "Full Name", "Platform", "Followers", "Engagement Rate", "Profile URL"];
    const rows = selectedProfiles.map((p) => [
      getDisplayUsername(p),
      p.fullname,
      p.platform || "unknown",
      p.followers,
      p.engagement_rate !== undefined ? `${(p.engagement_rate * 100).toFixed(2)}%` : "N/A",
      p.url || "",
    ]);
    
    const csvContent = 
      "data:text/csv;charset=utf-8," + 
      [headers.join(","), ...rows.map(row => row.map(val => `"${val}"`).join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${activeList.name.toLowerCase().replace(/\s+/g, "_")}_campaign.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [selectedProfiles, activeList.name]);

  // Campaign Analytics Calculations
  const analytics = useMemo(() => {
    if (selectedProfiles.length === 0) return null;
    
    const totalReach = selectedProfiles.reduce((sum, p) => sum + (p.followers || 0), 0);
    const erProfiles = selectedProfiles.filter((p) => p.engagement_rate !== undefined);
    const avgER = erProfiles.length > 0 
      ? erProfiles.reduce((sum, p) => sum + (p.engagement_rate || 0), 0) / erProfiles.length 
      : 0;

    return {
      reach: formatFollowers(totalReach),
      engagement: avgER > 0 ? `${(avgER * 100).toFixed(2)}%` : "N/A",
    };
  }, [selectedProfiles]);

  // Click outside to close list selector
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setListSelectOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Sync rename input default value
  useEffect(() => {
    if (isRenaming) {
      setRenameValue(activeList.name);
    }
  }, [isRenaming, activeList.name]);

  return (
    <section
      aria-label="Selected profiles campaign manager"
      className={[
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-4xl w-[calc(100%-2rem)] rounded-2xl shadow-2xl transition-all duration-300 border border-slate-200/60 dark:border-slate-800/60 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 text-left",
        expanded ? "max-h-[85vh] sm:max-h-[380px] overflow-y-auto" : "max-h-[72px]"
      ].join(" ")}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Left Side: Campaign Switcher & Toggle Drawer */}
        <div className="flex items-center gap-2.5 relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={handleToggleExpanded}
            aria-expanded={expanded}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 cursor-pointer"
            title={expanded ? "Collapse manager" : "Expand manager"}
          >
            <UserRoundCheck size={18} aria-hidden="true" />
          </button>
          
          <div className="flex flex-col items-start min-w-0">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none truncate max-w-[150px] sm:max-w-none">
              Campaign ({selectedProfiles.length})
            </span>
            
            <button
              type="button"
              onClick={() => setListSelectOpen(!listSelectOpen)}
              className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
            >
              <span className="truncate max-w-[100px] sm:max-w-[180px]">{activeList.name}</span>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {/* Campaign lists selection dropdown */}
            {listSelectOpen && (
              <div className="absolute left-0 bottom-full mb-2 z-50 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900 animate-in fade-in slide-in-from-bottom-1 duration-200">
                <div className="max-h-40 overflow-y-auto space-y-0.5">
                  {lists.map((list) => (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => {
                        setActiveList(list.id);
                        setListSelectOpen(false);
                        setExpanded(true); // Auto expand list when switching
                      }}
                      className={[
                        "flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition cursor-pointer",
                        list.id === activeListId
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400"
                          : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/80"
                      ].join(" ")}
                    >
                      <span className="truncate pr-1.5">{list.name}</span>
                      <span className="rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 dark:text-slate-400">
                        {list.profiles.length}
                      </span>
                    </button>
                  ))}
                </div>
                
                <div className="border-t border-slate-100 dark:border-slate-800 my-1"></div>
                
                {showCreateInput ? (
                  <form onSubmit={handleCreateList} className="p-1 space-y-1.5" onClick={e => e.stopPropagation()}>
                    <input
                      type="text"
                      autoFocus
                      required
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="List name..."
                      className="w-full rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-2 py-1 text-[11px] text-slate-800 dark:text-slate-200 focus:border-blue-500 focus:outline-none"
                    />
                    <div className="flex gap-1">
                      <button
                        type="submit"
                        className="flex-1 rounded bg-blue-600 py-1 text-[9px] font-bold text-white hover:bg-blue-700 transition cursor-pointer"
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCreateInput(false)}
                        className="flex-1 rounded bg-slate-100 dark:bg-slate-800 py-1 text-[9px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/80 transition cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowCreateInput(true);
                    }}
                    className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/30 transition cursor-pointer"
                  >
                    <Plus size={13} />
                    <span>Create Campaign</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Actions Bar */}
        <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
          {/* Export to CSV */}
          {selectedProfiles.length > 0 && (
            <button
              type="button"
              onClick={handleExportCSV}
              title="Export Campaign List as CSV"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 dark:hover:text-blue-400 transition cursor-pointer"
            >
              <Download size={15} />
            </button>
          )}

          {/* Rename Trigger */}
          <button
            type="button"
            onClick={() => setIsRenaming(!isRenaming)}
            title="Rename Campaign"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <FolderEdit size={15} />
          </button>

          {/* Delete Trigger */}
          <button
            type="button"
            onClick={handleDeleteActiveList}
            disabled={lists.length <= 1}
            title="Delete Campaign"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 transition cursor-pointer"
          >
            <FolderMinus size={15} />
          </button>

          {/* Clear Active List */}
          {selectedProfiles.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              title="Clear Campaign Shortlist"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 transition cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          )}

          <div className="hidden sm:block h-4 w-px bg-slate-200 dark:bg-slate-800 mx-1"></div>

          {/* Expand/Collapse Chevron */}
          <button
            type="button"
            onClick={handleToggleExpanded}
            className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <span className="hidden sm:inline">{expanded ? "Collapse" : "Expand"}</span>
            {expanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
          </button>
        </div>
      </div>

      {/* Expanded view: Rename Input, Campaign Analytics, and Shortlisted profiles */}
      {expanded && (
        <div className="mt-4 border-t border-slate-150 dark:border-slate-800/80 pt-3 animate-in fade-in duration-300">
          {isRenaming ? (
            <form onSubmit={handleRenameActiveList} className="flex gap-2 max-w-md">
              <input
                type="text"
                required
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                placeholder="Rename campaign..."
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 px-3 py-1.5 text-xs font-semibold focus:border-blue-500 focus:outline-none"
              />
              <div className="flex gap-1.5">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="rounded-xl bg-slate-100 dark:bg-slate-800 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : selectedProfiles.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500 font-medium">
              No influencers shortlisted in "{activeList.name}" yet. Click "Add" on creator cards to build your campaign!
            </div>
          ) : (
            <div className="flex flex-col gap-4.5">
              {/* Campaign Analytics Panel */}
              {analytics && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-4">
                  <div className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-950/20 px-3 py-2 text-left">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      <Users size={12} />
                      Est. Reach
                    </span>
                    <span className="block mt-0.5 text-sm font-extrabold text-slate-800 dark:text-slate-150">
                      {analytics.reach}
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-950/20 px-3 py-2 text-left">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                      <TrendingUp size={12} />
                      Avg Engagement
                    </span>
                    <span className="block mt-0.5 text-sm font-extrabold text-slate-800 dark:text-slate-150">
                      {analytics.engagement}
                    </span>
                  </div>
                </div>
              )}

              {/* Scrollable list of profile chips */}
              <div className="flex flex-wrap gap-2 overflow-y-auto max-h-40 sm:max-h-28 pr-1">
                {selectedProfiles.map((profile) => (
                  <SelectedProfileChip
                    key={profile.user_id}
                    profile={profile}
                    onRemove={removeProfile}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
});
