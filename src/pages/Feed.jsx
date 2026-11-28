import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import UserCard from "../components/UserCard";
import {
  fetchFeed,
  sendConnectionRequest,
} from "../features/feed/feedSlice";

const Feed = () => {
  const dispatch = useDispatch();
  const {
    profiles,
    totalProfiles,
    status,
    error,
    requestStatus,
    requestError,
  } = useSelector((store) => store.feed);
  const currentProfile = profiles[0];

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchFeed());
    }
  }, [dispatch, status]);

  const respondToCurrentProfile = (requestStatus) => {
    if (currentProfile) {
      dispatch(
        sendConnectionRequest({
          status: requestStatus,
          userId: currentProfile._id,
        })
      );
    }
  };

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#fff9fb] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#FD267A]">
            Find your next connection
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Discover developers
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500 sm:text-base">
            Meet people who build, create, and care about great code.
          </p>
        </header>

        {status === "loading" && (
          <div
            className="mx-auto w-full max-w-md animate-pulse overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl shadow-pink-900/5"
            aria-label="Loading profiles"
          >
            <div className="h-52 bg-gradient-to-br from-pink-100 via-rose-50 to-orange-100" />
            <div className="space-y-4 p-7">
              <div className="h-6 w-2/3 rounded bg-gray-100" />
              <div className="h-4 w-1/3 rounded bg-gray-100" />
              <div className="h-16 rounded bg-gray-100" />
              <div className="flex gap-2">
                <div className="h-8 w-20 rounded-full bg-gray-100" />
                <div className="h-8 w-24 rounded-full bg-gray-100" />
              </div>
            </div>
          </div>
        )}

        {status === "failed" && (
          <div
            role="alert"
            className="mx-auto max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-pink-900/5"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl text-red-500">
              !
            </div>
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              We couldn&apos;t load your feed
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchFeed())}
              className="mt-6 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200"
            >
              Try again
            </button>
          </div>
        )}

        {status === "succeeded" && !currentProfile && (
          <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white px-8 py-12 text-center shadow-xl shadow-pink-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-orange-100 text-2xl">
              ✨
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {totalProfiles === 0
                ? "No developers to show just yet"
                : "You’re all caught up"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Check back soon to discover more people in the community.
            </p>
          </div>
        )}

        {status === "succeeded" && currentProfile && (
          <>
            {requestError && (
              <p
                role="alert"
                className="mx-auto mb-5 max-w-md rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700"
              >
                {requestError}
              </p>
            )}
            <UserCard
              key={currentProfile._id}
              profile={currentProfile}
              remainingCount={profiles.length}
              disabled={requestStatus === "loading"}
              onIgnore={() => respondToCurrentProfile("ignored")}
              onInterested={() => respondToCurrentProfile("interested")}
            />
          </>
        )}
      </div>
    </main>
  );
};

export default Feed;
