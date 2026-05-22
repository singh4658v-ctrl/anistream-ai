import React, { createContext, useContext, useState, useEffect } from "react";
import { Anime } from "../types";

export interface UserProfile {
  favorites: Anime[];
  watchedEpisodes: Record<string, number[]>; // animeId -> array of watched episode numbers
}

interface ProfileContextType {
  profile: UserProfile;
  toggleFavorite: (anime: Anime) => void;
  markEpisodeWatched: (animeId: string, episode: number) => void;
}

const defaultProfile: UserProfile = {
  favorites: [],
  watchedEpisodes: {},
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const stored = localStorage.getItem("anistream_profile");
      return stored ? JSON.parse(stored) : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  useEffect(() => {
    localStorage.setItem("anistream_profile", JSON.stringify(profile));
  }, [profile]);

  const toggleFavorite = (anime: Anime) => {
    setProfile((prev) => {
      const exists = prev.favorites.some((a) => a.id === anime.id);
      if (exists) {
        return { ...prev, favorites: prev.favorites.filter((a) => a.id !== anime.id) };
      } else {
        return { ...prev, favorites: [...prev.favorites, anime] };
      }
    });
  };

  const markEpisodeWatched = (animeId: string, episode: number) => {
    setProfile((prev) => {
      const current = prev.watchedEpisodes[animeId] || [];
      if (current.includes(episode)) return prev;
      return {
        ...prev,
        watchedEpisodes: {
          ...prev.watchedEpisodes,
          [animeId]: [...current, episode].sort((a, b) => a - b),
        },
      };
    });
  };

  return (
    <ProfileContext.Provider value={{ profile, toggleFavorite, markEpisodeWatched }}>
      {children}
    </ProfileContext.Provider>
  );
}

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
};
