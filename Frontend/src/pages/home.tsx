import React, { useEffect, useState } from "react";
import {
  createShortUrl,
  deleteShortUrl,
  getUserUrlsService,
} from "../core/apiService";
import type { ShortenRequest } from "../core/interfaces";
import { useNavigate } from "react-router-dom";

type UserUrl = {
  id?: string | number;
  shortCode: string;
  originalUrl: string;
  shortUrl?: string;
  accessCount?: number;
  createdAt?: string | Date;
};

function Home() {
  const [userUrls, setUserUrls] = useState<UserUrl[]>([]);
  const [username, setUsername] = useState("");
  const [originalUrl, setOriginalUrl] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const storedUsername = localStorage.getItem("username");
    if (!storedUsername) return;

    setUsername(storedUsername);

    async function fetchUserUrls(username: string) {
      const urls = await getUserUrlsService(username);
      setUserUrls(Array.isArray(urls) ? urls : []);
      console.log("Fetched user URLs:", urls);
    }

    void fetchUserUrls(storedUsername);
  }, []);

  const handleCreateShortUrl = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (originalUrl.trim() === "") {
      alert("Please enter a valid URL.");
      return;
    }

    const createUrl = async () => {
      return await createShortUrl({ originalUrl, username } as ShortenRequest);
    };

    createUrl().then((data) => {
      if (data) {
        setUserUrls((current) => [...current, data as UserUrl]);
        setOriginalUrl("");
      }
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    alert("You have been logged out.");
    navigate("/login");
  };

  const handleDeleteUrl = (shortCode: string) => {
    async function deleteUrl(username: string, shortCode: string) {
      await deleteShortUrl(shortCode, username);
      setUserUrls((current) =>
        current.filter((url) => url.shortCode !== shortCode),
      );
    }
    deleteUrl(username, shortCode);
  };

  const handleLinkClick = (shortCode: string) => {
    setUserUrls((current) =>
      current.map((url) =>
        url.shortCode === shortCode
          ? { ...url, accessCount: (url.accessCount ?? 0) + 1 }
          : url,
      ),
    );
  };
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Your short links</h1>
            <p className="mt-1 text-sm text-slate-600">
              Create and manage your URLs.
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <form
            onSubmit={handleCreateShortUrl}
            className="flex flex-col gap-3 md:flex-row md:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="originalUrl"
                className="text-sm font-medium text-slate-700"
              >
                Enter URL to shorten
              </label>
              <input
                type="text"
                id="originalUrl"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com"
                className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Shorten URL
            </button>
          </form>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <table className="min-w-full table-fixed text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Click Count</th>
                <th className="px-4 py-3">Initial URL</th>
                <th className="px-4 py-3">Shortened URL</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {userUrls.map((url: any) => (
                <tr
                  key={url.shortCode ?? url.id ?? url.originalUrl}
                  className="hover:bg-slate-50"
                >
                  <td className="px-4 py-3 text-slate-700 justify-center flex">
                    {url.accessCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-slate-700 max-w-xs overflow-x-auto">
                    {url.originalUrl}
                  </td>
                  <td className="px-4 py-3">
                    <a
                      onClick={() => handleLinkClick(url.shortCode)}
                      href={url.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-900 underline decoration-slate-300 underline-offset-4 hover:text-slate-700"
                    >
                      {url.shortUrl}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {url.createdAt
                      ? new Date(url.createdAt).toLocaleString()
                      : new Date().toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteUrl(url.shortCode)}
                      className="text-sm font-medium text-rose-600 hover:text-rose-700"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Home;
