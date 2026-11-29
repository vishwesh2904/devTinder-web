import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState } from "react";


const InfoRow = ({ label, value, capitalize = false }) => (
  <div className="rounded-2xl border border-gray-100 bg-gray-50/60 px-4 py-3">
    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
      {label}
    </p>
    <p
      className={`mt-1 truncate text-sm font-semibold text-gray-900 ${capitalize ? "capitalize" : ""}`}
    >
      {value || "Not added"}
    </p>
  </div>
);

const Profile = () => {
  const user = useSelector((store) => store.user);
  const [imgFailed, setImgFailed] = useState(false);
  const [bannerImgFailed, setBannerImgFailed] = useState(false);


  if (!user) {
    return (
      <main className="flex min-h-[calc(100vh-68px)] items-center justify-center bg-[#fff9fb] px-4">
        <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-xl shadow-pink-900/5">
          <h1 className="text-xl font-bold text-gray-900">
            You're not signed in
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Log in to view and edit your profile.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105"
          >
            Log In
          </Link>
        </div>
      </main>
    );
  }

  const fullName =
    `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Your name";
  const initials =
    `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() ||
    "?";

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#fff9fb] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-3xl">
        <section className="overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-2xl shadow-pink-900/10">
          {/* Cover */}
          <div className="pointer-events-none relative h-40 bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56] sm:h-48">
            {user.bannerImage && !bannerImgFailed && (
              <img
                src={user.bannerImage}
                alt=""
                onError={() => setBannerImgFailed(true)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="absolute -left-12 -top-20 h-56 w-56 rounded-full border border-white/20" />
            <div className="absolute -bottom-28 -right-10 h-64 w-64 rounded-full border border-white/20" />
          </div>

          <div className="px-6 pb-8 sm:px-10">
            {/* Avatar + actions */}
            <div className="relative z-10 -mt-16 flex flex-col items-center gap-4 sm:-mt-20 sm:flex-row sm:items-end sm:justify-between">
              <div className="relative z-10 rounded-full bg-gradient-to-br from-[#FD267A] to-[#FF6036] p-1 shadow-xl shadow-pink-500/20">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-white text-4xl font-extrabold text-[#FD267A] sm:h-36 sm:w-36">
                  {user.profilePicture && !imgFailed ? (
                    <img
                      src={user.profilePicture}
                      alt=""
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
              </div>

              <Link
                to="/profile/edit"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-pink-500/40 focus:outline-none focus:ring-4 focus:ring-pink-200 active:scale-95"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                Edit Profile
              </Link>
            </div>

            {/* Name */}
            <div className="mt-5 text-center sm:text-left">
              <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
                {fullName}
                {user.age != null && (
                  <span className="ml-2 font-semibold text-gray-400">
                    {user.age}
                  </span>
                )}
              </h1>
              <p className="mt-1 text-sm font-medium text-[#FD267A]">
                Developer on devTinder
              </p>
            </div>

            {/* Details */}
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <InfoRow label="Email" value={user.emailId} />
              <InfoRow label="Age" value={user.age} />
              <InfoRow label="Gender" value={user.gender} capitalize />
            </div>

            {/* About */}
            <div className="mt-8">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                About
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-gray-600">
                {user.about ||
                  "You haven't added an about section yet. Tell other developers what you build."}
              </p>
            </div>

            {/* Skills */}
            <div className="mt-8">
              <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Skills
              </h2>
              {user.skills?.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {user.skills.map((skill, i) => (
                    <li
                      key={`${skill}-${i}`}
                      className="rounded-full border border-pink-100 bg-pink-50/70 px-4 py-1.5 text-xs font-semibold capitalize text-[#b83265]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-gray-500">
                  No skills added yet.
                </p>
              )}
            </div>

            {user.photos?.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-400">Photo gallery</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {user.photos.map((photo, index) => (
                    <img key={photo.publicId || photo.url || index} src={photo.url || photo} alt={`${fullName}'s gallery photo ${index + 1}`} className="aspect-square w-full rounded-2xl object-cover" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Profile;
