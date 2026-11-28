import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchConnections } from "../features/connections/connectionsSlice";

const Connections = () => {
  const [failedImages, setFailedImages] = useState({});
  const dispatch = useDispatch();
  const { connections, status, error } = useSelector(
    (store) => store.connections
  );
  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchConnections());
    }
  }, [dispatch, status]);

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#fff9fb] px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <header className="mb-9 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#FD267A]">
            Your people, your community
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            Connections
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-500 sm:text-base">
            Keep up with the developers you’ve connected with.
          </p>
        </header>

        {status === "loading" && (
          <div
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading connections"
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
              We couldn’t load your connections
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchConnections())}
              className="mt-6 rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200"
            >
              Try again
            </button>
          </div>
        )}

        {status === "succeeded" && connections.length === 0 && (
          <div className="mx-auto max-w-md rounded-3xl border border-gray-100 bg-white px-8 py-12 text-center shadow-xl shadow-pink-900/5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-100 to-orange-100 text-2xl">
              💞
            </div>
            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Your story starts here
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-500">
              Explore the community and connect with developers who inspire you.
            </p>
            <Link
              to="/feed"
              className="mt-6 inline-flex rounded-full bg-gradient-to-r from-[#FD267A] to-[#FF6036] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-pink-500/20 transition hover:brightness-105 focus:outline-none focus:ring-4 focus:ring-pink-200"
            >
              Discover people
            </Link>
          </div>
        )}

        {status === "succeeded" && connections.length > 0 && (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {connections.map((connection) => {
              const fullName =
                `${connection.firstName || ""} ${connection.lastName || ""}`.trim() ||
                "Developer";
              const imageKey = String(
                connection._id || connection.emailId || fullName
              );
              const initials =
                `${connection.firstName?.[0] || ""}${connection.lastName?.[0] || ""}`.toUpperCase() ||
                "D";

              return (
                <li
                  key={imageKey}
                  className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-lg shadow-pink-900/5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-900/10"
                >
                  <div className="relative h-36 bg-gradient-to-br from-[#FD267A] via-[#f65d89] to-[#FF8A56]">
                    {connection.bannerImage &&
                      !failedImages[`${imageKey}:banner`] && (
                          <img
                            src={connection.bannerImage}
                            alt=""
                            onError={() =>
                              setFailedImages((previous) => ({
                                ...previous,
                                [`${imageKey}:banner`]: true,
                              }))
                            }
                            className="absolute inset-0 h-full w-full object-cover object-center"
                          />
                        )}
                  </div>
                  <div className="relative z-10 -mt-10 px-6">
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#FD267A] bg-white text-lg font-extrabold text-[#FD267A]">
                      {connection.profilePicture &&
                      !failedImages[`${imageKey}:profile`] ? (
                        <img
                          src={connection.profilePicture}
                          alt={`${fullName}'s profile`}
                          onError={() =>
                            setFailedImages((previous) => ({
                              ...previous,
                              [`${imageKey}:profile`]: true,
                            }))
                          }
                          className="block h-full w-full object-cover object-center"
                        />
                      ) : (
                        initials
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <div className="mt-3 min-w-0">
                        <h2 className="truncate text-lg font-bold text-gray-900">
                          {fullName}
                          {connection.age != null && (
                            <span className="ml-2 font-semibold text-gray-400">
                              {connection.age}
                            </span>
                          )}
                        </h2>
                        <p className="mt-1 truncate text-sm font-medium text-[#FD267A]">
                          {connection.emailId || "Developer on devTinder"}
                        </p>
                    </div>

                    <p className="mt-5 min-h-12 text-sm leading-6 text-gray-500">
                      {connection.about || "Ready to build something great together."}
                    </p>

                    {Array.isArray(connection.skills) &&
                      connection.skills.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-2">
                          {connection.skills.slice(0, 4).map((skill) => (
                            <li
                              key={skill}
                              className="rounded-full border border-pink-100 bg-pink-50/70 px-3 py-1 text-xs font-semibold capitalize text-[#b83265]"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                      )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
};

export default Connections;
