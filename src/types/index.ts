
export interface Profile {
  id: number;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college: string;
  interests: string[];
}

export type SwipeDirection = "like" | "pass";

export interface Swipe {
  id: number;
  profileId: number;
  direction: SwipeDirection;
  createdAt: string;
}

export interface Match {
  id: number;
  profileId: number;
  matchedAt: string;
}

export interface SwipeResult {
  success: boolean;
  isMatch: boolean;
  match?: Profile;
  message: string;
}

export interface FeedResponse {
  profiles: Profile[];
}

export interface MatchesResponse {
  matches: Profile[];
}
