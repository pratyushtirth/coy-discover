
"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import {
  Heart,
  X,
  Home,
  Compass,
  MessageCircle,
  MapPin,
  GraduationCap,
  Sparkles,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import type { Profile, SwipeDirection } from "@/types";

type Tab = "home" | "discover" | "matches";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("discover");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedMatch, setSelectedMatch] = useState<Profile | null>(null);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const likeOpacity = useTransform(x, [30, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -30], [1, 0]);

  const loadFeed = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/feed");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load profiles.");
      }

      setProfiles(data.profiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMatches = useCallback(async () => {
    try {
      const response = await fetch("/api/matches");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load matches.");
      }

      setMatches(data.matches);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load matches.");
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadMatches();
  }, [loadFeed, loadMatches]);

  const handleSwipe = async (direction: SwipeDirection) => {
    const profile = profiles[0];

    if (!profile || busy) return;

    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/swipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId: profile.id,
          direction,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Swipe failed.");
      }

      setProfiles((current) =>
        current.filter((item) => item.id !== profile.id)
      );

      if (data.isMatch && data.match) {
        setSelectedMatch(data.match);
        await loadMatches();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Swipe failed.");
    } finally {
      setBusy(false);
      x.set(0);
    }
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: { offset: { x: number } }
  ) => {
    if (info.offset.x > 120) {
      handleSwipe("like");
    } else if (info.offset.x < -120) {
      handleSwipe("pass");
    }
  };

  return (
    <main className="min-h-screen bg-[#faf8f5] text-[#25221f]">
      <div className="mx-auto min-h-screen w-full max-w-md border-x border-[#eee9e3] bg-[#faf8f5]">

        {/* Header */}
        <header className="flex items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-black tracking-tight">
              coy<span className="text-[#f16b65]">.</span>
            </h1>
            <p className="text-xs text-[#918981]">
              Discover genuine connections
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f4e9e4] text-[#e8756d]">
            <Sparkles size={19} />
          </div>
        </header>

        {/* Navigation */}
        <nav className="mx-5 flex rounded-2xl bg-white p-1 shadow-sm">
          {([
            { id: "home", label: "Home", icon: Home },
            { id: "discover", label: "Discover", icon: Compass },
            { id: "matches", label: "Matches", icon: Heart },
          ] as const).map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  if (tab.id === "matches") loadMatches();
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#f16b65] text-white shadow-sm"
                    : "text-[#8f8780] hover:bg-[#faf5f1]"
                }`}
              >
                <Icon size={17} />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Main content */}
        <section className="px-5 pb-28 pt-7">

          {activeTab === "home" && (
            <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
              <Sparkles className="mx-auto mb-4 text-[#f16b65]" size={34} />
              <h2 className="text-xl font-bold">Welcome to Coy Discover</h2>
              <p className="mt-2 text-sm leading-6 text-[#918981]">
                Your space for finding genuine connections.
                Head to Discover and meet someone new.
              </p>
              <button
                onClick={() => setActiveTab("discover")}
                className="mt-6 rounded-full bg-[#f16b65] px-6 py-3 text-sm font-semibold text-white"
              >
                Start discovering
              </button>
            </div>
          )}

          {activeTab === "discover" && (
            <>
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f16b65]">
                    Find your person
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold">
                    Discover
                  </h2>
                </div>
                <span className="text-xs text-[#928980]">
                  {profiles.length} profiles left
                </span>
              </div>

              {loading ? (
                <div className="flex h-[480px] flex-col items-center justify-center gap-3">
                  <LoaderCircle className="animate-spin text-[#f16b65]" size={32} />
                  <p className="text-sm text-[#918981]">Finding people...</p>
                </div>
              ) : error ? (
                <div className="rounded-3xl bg-white p-8 text-center">
                  <p className="text-sm text-red-500">{error}</p>
                  <button
                    onClick={loadFeed}
                    className="mt-4 rounded-full bg-[#f16b65] px-5 py-2 text-sm font-semibold text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : profiles.length === 0 ? (
                <div className="flex h-[480px] flex-col items-center justify-center rounded-3xl bg-white p-8 text-center shadow-sm">
                  <Heart size={42} className="mb-4 text-[#f16b65]" />
                  <h3 className="text-xl font-bold">You&apos;re all caught up!</h3>
                  <p className="mt-2 text-sm text-[#918981]">
                    You&apos;ve explored everyone available. Check back later for more profiles.
                  </p>
                  <button
                    onClick={loadFeed}
                    className="mt-6 flex items-center gap-2 rounded-full bg-[#f16b65] px-5 py-3 text-sm font-semibold text-white"
                  >
                    <RotateCcw size={16} />
                    Refresh feed
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative h-[510px]">
                    {/* Next profile preview */}
                    {profiles[1] && (
                      <div className="absolute inset-x-3 top-3 h-[490px] overflow-hidden rounded-[28px] bg-white shadow-sm">
                        <img
                          src={profiles[1].photo}
                          alt=""
                          className="h-full w-full object-cover opacity-60"
                        />
                      </div>
                    )}

                    <AnimatePresence mode="popLayout">
                      {profiles[0] && (
                        <motion.div
                          key={profiles[0].id}
                          drag="x"
                          dragConstraints={{ left: 0, right: 0 }}
                          dragElastic={0.8}
                          onDragEnd={handleDragEnd}
                          style={{ x, rotate }}
                          initial={{ opacity: 0, scale: 0.9, y: 30 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.8, y: 30 }}
                          transition={{ duration: 0.25 }}
                          className="absolute inset-0 cursor-grab overflow-hidden rounded-[28px] bg-white shadow-xl active:cursor-grabbing"
                        >
                          <img
                            src={profiles[0].photo}
                            alt={profiles[0].name}
                            draggable={false}
                            className="absolute inset-0 h-full w-full object-cover"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />

                          <motion.div
                            style={{ opacity: likeOpacity }}
                            className="absolute left-5 top-7 rotate-[-12deg] rounded-lg border-4 border-green-400 px-4 py-2 text-2xl font-black text-green-400"
                          >
                            LIKE
                          </motion.div>

                          <motion.div
                            style={{ opacity: passOpacity }}
                            className="absolute right-5 top-7 rotate-[12deg] rounded-lg border-4 border-red-400 px-4 py-2 text-2xl font-black text-red-400"
                          >
                            PASS
                          </motion.div>

                          <div className="absolute bottom-0 w-full p-6 text-white">
                            <div className="mb-2 flex items-center gap-2">
                              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                                <MapPin size={12} className="mr-1 inline" />
                                {profiles[0].city}
                              </span>
                            </div>

                            <h3 className="text-3xl font-extrabold">
                              {profiles[0].name}, {profiles[0].age}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-white/90">
                              {profiles[0].bio}
                            </p>

                            <p className="mt-3 flex items-center gap-2 text-xs text-white/80">
                              <GraduationCap size={15} />
                              {profiles[0].college}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {profiles[0].interests.map((interest) => (
                                <span
                                  key={interest}
                                  className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs backdrop-blur-md"
                                >
                                  {interest}
                                </span>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Swipe controls */}
                  <div className="mt-7 flex items-center justify-center gap-7">
                    <button
                      disabled={busy}
                      onClick={() => handleSwipe("pass")}
                      aria-label="Pass profile"
                      className="flex h-16 w-16 items-center justify-center rounded-full border border-[#f0d9d5] bg-white text-[#e96d69] shadow-md transition hover:scale-110 disabled:opacity-50"
                    >
                      <X size={29} strokeWidth={2.5} />
                    </button>

                    <button
                      disabled={busy}
                      onClick={() => handleSwipe("like")}
                      aria-label="Like profile"
                      className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[#f16b65] text-white shadow-lg shadow-[#f16b65]/30 transition hover:scale-110 disabled:opacity-50"
                    >
                      {busy ? (
                        <LoaderCircle size={29} className="animate-spin" />
                      ) : (
                        <Heart size={31} fill="currentColor" />
                      )}
                    </button>
                  </div>

                  <p className="mt-5 text-center text-xs text-[#a69c93]">
                    Swipe right to like · Swipe left to pass
                  </p>
                </>
              )}
            </>
          )}

          {activeTab === "matches" && (
            <>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f16b65]">
                Your connections
              </p>
              <h2 className="mb-6 mt-1 text-2xl font-extrabold">
                Your Matches ❤️
              </h2>

              {matches.length === 0 ? (
                <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
                  <Heart className="mx-auto mb-3 text-[#f16b65]" size={36} />
                  <h3 className="font-bold">No matches yet</h3>
                  <p className="mt-2 text-sm text-[#918981]">
                    Keep discovering. Your next connection might be one swipe away.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {matches.map((profile) => (
                    <div
                      key={profile.id}
                      className="flex items-center gap-4 rounded-2xl bg-white p-3 shadow-sm"
                    >
                      <img
                        src={profile.photo}
                        alt={profile.name}
                        className="h-16 w-16 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold">
                          {profile.name}, {profile.age}
                        </h3>
                        <p className="mt-1 text-xs text-[#918981]">
                          {profile.city}
                        </p>
                      </div>
                      <Heart size={21} className="text-[#f16b65]" fill="currentColor" />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        {/* Match celebration */}
        <AnimatePresence>
          {selectedMatch && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.7, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                className="w-full max-w-sm rounded-[32px] bg-[#fffaf5] p-7 text-center"
              >
                <Sparkles className="mx-auto mb-3 text-[#f16b65]" size={38} />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#f16b65]">
                  A new connection
                </p>
                <h2 className="mt-2 text-4xl font-black">It&apos;s a match!</h2>

                <div className="mx-auto my-6 h-36 w-36 overflow-hidden rounded-full border-4 border-[#f16b65]">
                  <img
                    src={selectedMatch.photo}
                    alt={selectedMatch.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <p className="text-lg font-bold">
                  You and {selectedMatch.name} liked each other.
                </p>
                <p className="mt-2 text-sm text-[#918981]">
                  Sometimes the best connections start with one swipe.
                </p>

                <button
                  onClick={() => setSelectedMatch(null)}
                  className="mt-7 w-full rounded-full bg-[#f16b65] py-4 font-bold text-white"
                >
                  Keep discovering
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <footer className="fixed bottom-0 left-0 right-0 mx-auto flex max-w-md items-center justify-center gap-2 border-t border-[#eee9e3] bg-[#faf8f5]/95 px-4 py-3 text-xs text-[#a69c93] backdrop-blur-md">
          <MessageCircle size={14} />
          Built for genuine connections
        </footer>
      </div>
    </main>
  );
}
