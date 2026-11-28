import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  fetchReceivedRequests,
  reviewRequest,
} from "../features/requests/requestsSlice";

const Requests = () => {
  const [failedImages, setFailedImages] = useState({});
  const dispatch = useDispatch();
  const {
    requests,
    status,
    error,
    reviewingRequestId,
    reviewingStatus,
    reviewError,
  } = useSelector((store) => store.requests);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchReceivedRequests());
    }
  }, [dispatch, status]);

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#fff9fb] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#FD267A]">
            Someone wants to connect
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Received requests
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500 sm:text-base">
            Developers who are interested in connecting with you.
          </p>
        </header>

        {status === "loading" && (
          <div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading received requests"
          >
            {[...Array(3)].map((_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-3xl border border-gray-100 bg-white p-6 shadow-lg shadow-pink-900/5"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-pink-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 rounded bg-gray-100" />
                    <div className="h-3 w-1/3 rounded bg-gray-100" />
                  </div>
                </div>
                <div className="mt-5 h-12 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        )}

        {status === "failed" && (
          <div
            role="alert"
            className="mx-auto max-w-md rounded-3xl border border-red-100 bg-white p-8 text-center shadow-xl shadow-pink-900/5"
          >
            <h2 className="text-xl font-bold text-gray-900">
              We couldn’t load your requests
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchReceivedRequests())}
              className="mt-6 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200"
            >
              Try again
            </button>
          </div>
        )}

        {status === "succeeded" && requests.length === 0 && (
          <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white px-8 py-12 text-center shadow-xl shadow-pink-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-orange-100 text-2xl">
              💌
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">
              No requests yet
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              When someone wants to connect, their request will show up here.
            </p>
            <Link
              to="/feed"
              className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200"
            >
              Discover people
            </Link>
          </div>
        )}

        {status === "succeeded" && requests.length > 0 && (
          <>
            {reviewError && (
              <p
                role="alert"
                className="mx-auto mb-5 max-w-2xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-700"
              >
                {reviewError}
              </p>
            )}
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {requests.map((request) => {
              const sender =
                request.fromUserId ?? request.sender ?? request.user ?? request;
              const requestId = request._id;
              const isReviewing = String(reviewingRequestId) === String(requestId);
              const fullName =
                `${sender.firstName || ""} ${sender.lastName || ""}`.trim() ||
                "Developer";
              const imageKey = String(requestId || sender._id || fullName);
              const initials =
                `${sender.firstName?.[0] || ""}${sender.lastName?.[0] || ""}`.toUpperCase() ||
                "D";

              return (
                <li
                  key={
                    request._id ||
                    request.id ||
                    sender._id ||
                    sender.emailId ||
                    fullName
                  }
                  className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg shadow-pink-900/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-900/10"
                >
                  <div className="relative h-36 bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56]">
                    {sender.bannerImage && !failedImages[`${imageKey}:banner`] && (
                      <img
                        src={sender.bannerImage}
                        alt=""
                        onError={() => setFailedImages((previous) => ({ ...previous, [`${imageKey}:banner`]: true }))}
                        className="absolute inset-0 h-full w-full object-cover object-center"
                      />
                    )}
                  </div>
                  <div className="relative z-10 -mt-10 px-6">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#FD267A] bg-white text-lg font-extrabold text-[#FD267A]">
                      {sender.profilePicture && !failedImages[`${imageKey}:profile`] ? (
                        <img
                          src={sender.profilePicture}
                          alt={`${fullName}'s profile`}
                          onError={() => setFailedImages((previous) => ({ ...previous, [`${imageKey}:profile`]: true }))}
                          className="block h-full w-full object-cover object-center"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <div className="mt-3 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg font-bold text-gray-900">
                        {fullName}
                        {sender.age != null && (
                          <span className="ml-2 font-semibold text-gray-400">
                            {sender.age}
                          </span>
                        )}
                      </h2>
                      <p className="mt-1 truncate text-sm font-medium text-[#FD267A]">
                        {sender.emailId || "Developer on devTinder"}
                      </p>
                      </div>
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink-50 text-[#FD267A]"
                        aria-label="Connection request"
                        title="Connection request"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="h-5 w-5"
                          aria-hidden="true"
                        >
                          <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0 1 16.5 3C19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.51L12 21.35Z" />
                        </svg>
                      </span>
                    </div>

                    <p className="mt-5 min-h-12 text-sm leading-6 text-gray-500">
                      {sender.about || "Would like to connect with you."}
                    </p>

                    {Array.isArray(sender.skills) && sender.skills.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {sender.skills.slice(0, 4).map((skill) => (
                          <li
                            key={skill}
                            className="rounded-full border border-pink-100 bg-pink-50/70 px-3 py-1 text-xs font-semibold capitalize text-[#b83265]"
                          >
                            {skill}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-6 flex gap-3">
                      <button
                        type="button"
                        disabled={!requestId || Boolean(reviewingRequestId)}
                        onClick={() =>
                          dispatch(
                            reviewRequest({ requestId, status: "accepted" })
                          )
                        }
                        className="flex-1 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isReviewing && reviewingStatus === "accepted"
                          ? "Accepting..."
                          : "Accept"}
                      </button>
                      <button
                        type="button"
                        disabled={!requestId || Boolean(reviewingRequestId)}
                        onClick={() =>
                          dispatch(
                            reviewRequest({ requestId, status: "rejected" })
                          )
                        }
                        className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-bold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isReviewing && reviewingStatus === "rejected"
                          ? "Rejecting..."
                          : "Reject"}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            </ul>
          </>
        )}
      </div>
    </main>
  );
};

export default Requests;
