import { useCallback, useEffect, useRef, useState } from "react";

const SWIPE_THRESHOLD = 110; // px the card must travel to count as a swipe
const EXIT_MS = 250;

const UserCard = ({
  profile,
  remainingCount,
  onIgnore,
  onInterested,
  disabled = false,
}) => {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState(null); // "left" | "right" | null
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [bannerImageFailed, setBannerImageFailed] = useState(false);
  const startX = useRef(0);
  const timer = useRef(null);

  const initials =
    `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "?";

  // Fly the card off-screen, then report the decision
  const swipe = useCallback(
    (dir) => {
      if (exitDir || disabled) return;
      setExitDir(dir);
      setDragging(false);
      setDx(dir === "right" ? window.innerWidth : -window.innerWidth);
      timer.current = setTimeout(() => {
        if (dir === "right") onInterested?.();
        else onIgnore?.();
        setExitDir(null);
        setDx(0);
      }, EXIT_MS);
    },
    [disabled, exitDir, onIgnore, onInterested]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  // Keyboard: ← ignore, → interested
  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") swipe("left");
      if (e.key === "ArrowRight") swipe("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [swipe]);

  // Pointer (mouse + touch) handlers
  const handlePointerDown = (e) => {
    if (exitDir || disabled || e.target.closest("button")) return;
    startX.current = e.clientX;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    setDx(e.clientX - startX.current);
  };

  const handlePointerEnd = () => {
    if (!dragging) return;
    setDragging(false);
    if (dx > SWIPE_THRESHOLD) swipe("right");
    else if (dx < -SWIPE_THRESHOLD) swipe("left");
    else setDx(0); // not far enough, snap back
  };

  const stampOpacity = Math.min(Math.abs(dx) / SWIPE_THRESHOLD, 1);

  return (
    <section
      aria-label="Developer profile"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{
        transform: `translateX(${dx}px) rotate(${dx / 20}deg)`,
        transition: dragging
          ? "none"
          : `transform ${EXIT_MS}ms ease-out, opacity ${EXIT_MS}ms ease-out`,
        opacity: exitDir ? 0 : 1,
        touchAction: "pan-y", // vertical scroll still works, horizontal drag is ours
      }}
      className={`relative mx-auto w-full max-w-md select-none overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-2xl shadow-pink-900/10 ${
        disabled
          ? "cursor-not-allowed"
          : dragging
            ? "cursor-grabbing"
            : "cursor-grab"
      }`}
    >
      {/* Swipe stamps */}
      <span
        style={{ opacity: dx > 0 ? stampOpacity : 0 }}
        className="pointer-events-none absolute left-6 top-20 z-10 -rotate-12 rounded-lg border-4 border-emerald-400 bg-white/70 px-3 py-1 text-2xl font-extrabold tracking-widest text-emerald-500"
      >
        Interested
      </span>
      <span
        style={{ opacity: dx < 0 ? stampOpacity : 0 }}
        className="pointer-events-none absolute right-6 top-20 z-10 rotate-12 rounded-lg border-4 border-gray-400 bg-white/70 px-3 py-1 text-2xl font-extrabold tracking-widest text-gray-500"
      >
        Ignore
      </span>

      <div className="relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56]">
        {profile.bannerImage && !bannerImageFailed && (
          <img
            src={profile.bannerImage}
            alt=""
            onError={() => setBannerImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute -left-12 -top-20 h-56 w-56 rounded-full border border-white/20" />
        <div className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/20" />
        <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white/80 bg-white/20 text-5xl font-extrabold text-white shadow-xl backdrop-blur-sm">
          {profile.profilePicture && !profileImageFailed ? (
            <img
              src={profile.profilePicture}
              alt={`${profile.firstName || "Developer"}'s profile`}
              onError={() => setProfileImageFailed(true)}
              className="block h-full w-full object-cover object-center"
            />
          ) : (
            initials
          )}
        </div>
        <span className="absolute bottom-5 left-6 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold tracking-wide text-white backdrop-blur">
          DEVELOPER
        </span>
        <span className="absolute right-6 top-5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {remainingCount} {remainingCount === 1 ? "profile" : "profiles"} left
        </span>
      </div>

      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
              {profile.firstName} {profile.lastName}
              {profile.age != null && (
                <span className="ml-2 font-semibold text-gray-500">{profile.age}</span>
              )}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#FD267A]">Developer on devTinder</p>
          </div>
          <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink-50 text-[#FD267A]">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
              <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
            </svg>
          </span>
        </div>

        <p className="mt-5 min-h-12 text-sm leading-6 text-gray-600">
          {profile.about || "Ready to connect and build something great."}
        </p>

        {profile.skills?.length > 0 && (
          <div className="mt-5">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-400">Skills</p>
            <ul className="flex flex-wrap gap-2">
              {profile.skills.map((skill, i) => (
                <li
                  key={`${skill}-${i}`}
                  className="rounded-full border border-pink-100 bg-pink-50/70 px-3 py-1.5 text-xs font-semibold capitalize text-[#b83265]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => swipe("left")}
            disabled={disabled}
            aria-label="Ignore profile"
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white px-5 text-sm font-bold text-gray-600 shadow-md transition hover:-translate-y-0.5 hover:border-gray-300 hover:text-gray-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
            Ignore
          </button>
          <button
            type="button"
            onClick={() => swipe("right")}
            disabled={disabled}
            aria-label="Interested in profile"
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] px-5 text-sm font-bold text-white shadow-lg shadow-pink-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pink-500/40 focus:outline-none focus:ring-4 focus:ring-pink-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7" aria-hidden="true">
              <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
            </svg>
            Interested
          </button>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          Swipe right or press → for interested; swipe left or press ← to ignore
        </p>
      </div>
    </section>
  );
};

export default UserCard;
