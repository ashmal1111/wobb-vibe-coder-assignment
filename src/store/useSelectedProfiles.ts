import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Influencer } from "@/types/influencer";

export interface List {
  id: string;
  name: string;
  profiles: Influencer[];
}

interface SelectedProfilesState {
  lists: List[];
  activeListId: string;
  selectedProfiles: Influencer[]; // Active list's profiles (backward compatibility)
  
  createList: (name: string) => void;
  deleteList: (id: string) => void;
  renameList: (id: string, name: string) => void;
  setActiveList: (id: string) => void;
  
  addProfile: (profile: Influencer) => void;
  removeProfile: (profileId: string) => void;
  isSelected: (profileId: string) => boolean;
  clearAll: () => void;
  toggleProfile: (profile: Influencer) => void;
  
  isProfileInList: (listId: string, profileId: string) => boolean;
  addProfileToList: (listId: string, profile: Influencer) => void;
  removeProfileFromList: (listId: string, profileId: string) => void;
}

const DEFAULT_LIST_ID = "default";
const DEFAULT_LISTS: List[] = [
  {
    id: DEFAULT_LIST_ID,
    name: "My Shortlist",
    profiles: [],
  },
];

export const useSelectedProfiles = create<SelectedProfilesState>()(
  persist(
    (set, get) => ({
      lists: DEFAULT_LISTS,
      activeListId: DEFAULT_LIST_ID,
      selectedProfiles: [],

      createList: (name) =>
        set((state) => {
          const trimmedName = name.trim();
          if (!trimmedName) return {};
          // Avoid duplicate list names
          if (state.lists.some((l) => l.name.toLowerCase() === trimmedName.toLowerCase())) {
            return {};
          }
          const newList: List = {
            id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
            name: trimmedName,
            profiles: [],
          };
          return {
            lists: [...state.lists, newList],
          };
        }),

      deleteList: (id) =>
        set((state) => {
          // Cannot delete the only remaining list
          if (state.lists.length <= 1) return {};
          
          const filteredLists = state.lists.filter((l) => l.id !== id);
          let nextActiveListId = state.activeListId;
          if (state.activeListId === id) {
            nextActiveListId = filteredLists[0].id;
          }
          
          const activeList = filteredLists.find((l) => l.id === nextActiveListId) || filteredLists[0];
          return {
            lists: filteredLists,
            activeListId: nextActiveListId,
            selectedProfiles: activeList ? activeList.profiles : [],
          };
        }),

      renameList: (id, name) =>
        set((state) => {
          const trimmedName = name.trim();
          if (!trimmedName) return {};
          return {
            lists: state.lists.map((l) =>
              l.id === id ? { ...l, name: trimmedName } : l
            ),
          };
        }),

      setActiveList: (id) =>
        set((state) => {
          const activeList = state.lists.find((l) => l.id === id);
          if (!activeList) return {};
          return {
            activeListId: id,
            selectedProfiles: activeList.profiles,
          };
        }),

      isProfileInList: (listId, profileId) => {
        const list = get().lists.find((l) => l.id === listId);
        return list ? list.profiles.some((p) => p.user_id === profileId) : false;
      },

      addProfileToList: (listId, profile) =>
        set((state) => {
          const lists = state.lists.map((list) => {
            if (list.id === listId) {
              if (list.profiles.some((p) => p.user_id === profile.user_id)) {
                return list;
              }
              return {
                ...list,
                profiles: [...list.profiles, profile],
              };
            }
            return list;
          });
          
          const activeList = lists.find((l) => l.id === state.activeListId);
          return {
            lists,
            selectedProfiles: activeList ? activeList.profiles : state.selectedProfiles,
          };
        }),

      removeProfileFromList: (listId, profileId) =>
        set((state) => {
          const lists = state.lists.map((list) => {
            if (list.id === listId) {
              return {
                ...list,
                profiles: list.profiles.filter((p) => p.user_id !== profileId),
              };
            }
            return list;
          });
          
          const activeList = lists.find((l) => l.id === state.activeListId);
          return {
            lists,
            selectedProfiles: activeList ? activeList.profiles : state.selectedProfiles,
          };
        }),

      // Active list shortcuts (for backward compatibility)
      addProfile: (profile) => {
        const { activeListId } = get();
        get().addProfileToList(activeListId, profile);
      },

      removeProfile: (profileId) => {
        const { activeListId } = get();
        get().removeProfileFromList(activeListId, profileId);
      },

      isSelected: (profileId) => {
        const { activeListId } = get();
        return get().isProfileInList(activeListId, profileId);
      },

      clearAll: () => {
        const { activeListId } = get();
        set((state) => {
          const lists = state.lists.map((list) => {
            if (list.id === activeListId) {
              return { ...list, profiles: [] };
            }
            return list;
          });
          return {
            lists,
            selectedProfiles: [],
          };
        });
      },

      toggleProfile: (profile) => {
        const { activeListId } = get();
        if (get().isProfileInList(activeListId, profile.user_id)) {
          get().removeProfileFromList(activeListId, profile.user_id);
        } else {
          get().addProfileToList(activeListId, profile);
        }
      },
    }),
    {
      name: "wobb-selected-profiles",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const activeList = state.lists.find((l) => l.id === state.activeListId) || state.lists[0];
          state.selectedProfiles = activeList ? activeList.profiles : [];
        }
      },
    }
  )
);
