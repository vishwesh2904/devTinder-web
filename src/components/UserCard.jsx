import { useCallback, useEffect, useRef, useState } from "react";

const SWIPE_THRESHOLD = 110;
const EXIT_MS = 250;

const SectionLabel = ({ children, aside }) => (
  <div className="mb-2 flex items-center justify-between">
    <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">{children}</h3>
    {aside && <span className="text-xs font-medium text-gray-400">{aside}</span>}
  </div>
);

const UserCard = ({ profile, onIgnore, onInterested, remainingCount, disabled = false }) => {
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState(null); // "left" | "right" | null
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [bannerImageFailed, setBannerImageFailed] = useState(false);
  const startX = useRef(0);
  const timer = useRef(null);

  const fullName =
    `${profile.firstName || ""} ${profile.lastName || ""}`.trim() || "Developer";
  const initials =
    `${profile.firstName?.[0] || ""}${profile.lastName?.[0] || ""}`.toUpperCase() || "?";
  const skills = profile.skills || [];
  const photos = profile.photos || [];

  const swipe = useCallback(
    (dir) => {
      if (exitDir || disabled) return;
      setExitDir(dir);
      setDragging(false);
      setDx(dir === "right" ? window.innerWidth : -window.innerWidth);

      timer.current = setTimeout(async () => {
        let ok = true;
        try {
          const result = dir === "right" ? await onInterested?.() : await onIgnore?.();
          ok = result !== false;
        } catch {
          ok = false;
        }
        if (!ok) {
          setExitDir(null);
          setDx(0);
        }
      }, EXIT_MS);
    },
    [disabled, exitDir, onIgnore, onInterested]
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "ArrowLeft") swipe("left");
      if (e.key === "ArrowRight") swipe("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [swipe]);

  const handlePointerDown = (e) => {
    if (exitDir || disabled || e.button > 0 || e.target.closest("button, [data-no-swipe]")) return;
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
    else setDx(0);
  };

  const stampOpacity = Math.min(Math.abs(dx) / SWIPE_THRESHOLD, 1);

  return (
    <section
      aria-label={`${fullName}'s profile`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{
        transform: `translateX(${dx}px) rotate(${dx / 25}deg)`,
        transition: dragging
          ? "none"
          : `transform ${EXIT_MS}ms ease-out, opacity ${EXIT_MS}ms ease-out`,
        opacity: exitDir ? 0 : 1,
        touchAction: "pan-y",
      }}
      className={`relative mx-auto flex h-[min(76dvh,46rem)] min-h-[28rem] w-full max-w-md select-none flex-col overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-2xl shadow-pink-900/10 ${
        disabled ? "cursor-not-allowed" : dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Swipe stamps */}
      <span
        style={{ opacity: dx > 0 ? stampOpacity : 0 }}
        className="pointer-events-none absolute left-5 top-5 z-30 -rotate-12 rounded-lg border-[3px] border-emerald-400 bg-white/85 px-3 py-1 text-base font-extrabold uppercase tracking-wider text-emerald-500"
      >
        Interested
      </span>
      <span
        style={{ opacity: dx < 0 ? stampOpacity : 0 }}
        className="pointer-events-none absolute right-5 top-5 z-30 rotate-12 rounded-lg border-[3px] border-gray-400 bg-white/85 px-3 py-1 text-base font-extrabold uppercase tracking-wider text-gray-500"
      >
        Ignore
      </span>
      {remainingCount != null && (
        <span className="pointer-events-none absolute right-5 top-16 z-20 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-bold text-gray-700 shadow-sm backdrop-blur-sm">
          {remainingCount} {remainingCount === 1 ? "card" : "cards"} left
        </span>
      )}

      {/* The WHOLE card content scrolls together */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {/* Banner + avatar */}
        <div className="relative h-36 shrink-0 sm:h-40">
          <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56]">
            {profile.bannerImage && !bannerImageFailed && (
              <img
                src={profile.bannerImage}
                alt=""
                draggable={false}
                onError={() => setBannerImageFailed(true)}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
            )}
            <div className="absolute -left-12 -top-20 h-56 w-56 rounded-full border border-white/20" />
            <div className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/20" />
          </div>

          <div className="absolute bottom-0 left-6 z-10 translate-y-1/2 rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] p-1 shadow-xl shadow-pink-500/20 sm:left-8">
            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-3xl font-extrabold text-[#FD267A] sm:h-28 sm:w-28">
              {profile.profilePicture && !profileImageFailed ? (
                <img
                  src={profile.profilePicture}
                  alt=""
                  draggable={false}
                  onError={() => setProfileImageFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                initials
              )}
            </div>
          </div>
        </div>

        {/* Identity */}
        <div className="px-6 pb-5 pt-16 sm:px-8 sm:pt-[4.5rem]">
          <h2 className="break-words text-2xl font-extrabold tracking-tight text-gray-900">
            {fullName}
            {profile.age != null && (
              <span className="ml-2 font-semibold text-gray-400">{profile.age}</span>
            )}
          </h2>
          <p className="mt-1 text-sm font-medium text-[#FD267A]">
            Developer on devTinder
            {profile.gender && (
              <span className="font-normal capitalize text-gray-400"> · {profile.gender}</span>
            )}
          </p>
        </div>

        {/* Details */}
        <div className="border-t border-gray-100 px-6 py-5 sm:px-8">
          <SectionLabel>About</SectionLabel>
          <p className="whitespace-pre-line break-words text-sm leading-6 text-gray-600">
            {profile.about || "Ready to connect and build something great."}
          </p>

          {skills.length > 0 && (
            <div className="mt-6">
              <SectionLabel aside={`${skills.length}`}>Skills</SectionLabel>
              <ul className="flex flex-wrap gap-2">
                {skills.map((skill, i) => (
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

          {photos.length > 0 && (
            <div className="mt-6">
              <SectionLabel aside={`${photos.length} ${photos.length === 1 ? "photo" : "photos"}`}>
                Gallery
              </SectionLabel>
              <div
                data-no-swipe
                className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2"
              >
                {photos.map((photo, index) => (
                  <img
                    key={photo.publicId || photo.url || index}
                    src={photo.url || photo}
                    alt={`${fullName}'s photo ${index + 1}`}
                    loading="lazy"
                    draggable={false}
                    className="aspect-[4/3] w-[80%] shrink-0 snap-center rounded-2xl bg-gray-100 object-cover"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pinned actions */}
      <footer className="shrink-0 border-t border-gray-100 bg-white px-6 py-4 sm:px-8">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => swipe("left")}
            disabled={disabled}
            aria-label={`Ignore ${profile.firstName || "this developer"}`}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-gray-200 bg-white text-sm font-bold text-gray-600 transition hover:-translate-y-0.5 hover:border-gray-300 hover:bg-gray-50 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-gray-100 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
            Ignore
          </button>
          <button
            type="button"
            onClick={() => swipe("right")}
            disabled={disabled}
            aria-label={`Show interest in ${profile.firstName || "this developer"}`}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] text-sm font-bold text-white shadow-lg shadow-pink-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pink-500/40 focus:outline-none focus:ring-4 focus:ring-pink-200 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
              <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
            </svg>
            Interested
          </button>
        </div>
        <p className="mt-3 hidden text-center text-xs text-gray-400 sm:block">
          Drag the card or use ← → keys
        </p>
      </footer>
    </section>
  );
};

export default UserCard;
