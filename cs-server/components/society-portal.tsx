"use client";

import type { FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

type AuthUser = {
  id: string;
  username: string;
  role: "admin" | "user";
  accessLevel: number;
  mustChangePassword: boolean;
};

type DocumentItem = {
  id: string;
  title: string;
  description: string;
  accessLevel: number;
  filename: string;
  contentType: string;
  size: number;
  uploadedBy: string | null;
  createdAt: string;
};

type UserItem = {
  id: string;
  username: string;
  role: "admin" | "user";
  accessLevel: number;
  mustChangePassword: boolean;
};

type NewUserForm = {
  username: string;
  password: string;
  role: "admin" | "user";
  accessLevel: string;
};

type Notice = {
  type: "success" | "error" | "info";
  text: string;
} | null;

const initialLogin = {
  username: "AdminUser",
  password: "AdminPassWord",
};

const initialPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const initialUpload = {
  title: "",
  description: "",
  accessLevel: "1",
  file: null as File | null,
};

const initialUser: NewUserForm = {
  username: "",
  password: "",
  role: "user",
  accessLevel: "1",
};

async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function formatSize(size: number) {
  if (!size) {
    return "0 KB";
  }

  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateString));
}

export default function SocietyPortal() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [passwordForm, setPasswordForm] = useState(initialPassword);
  const [uploadForm, setUploadForm] = useState(initialUpload);
  const [userForm, setUserForm] = useState<NewUserForm>(initialUser);
  const [selectedDocument, setSelectedDocument] = useState<DocumentItem | null>(
    null,
  );
  const [notice, setNotice] = useState<Notice>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const lockedForPasswordReset = Boolean(currentUser?.mustChangePassword);

  const documentCount = documents.length;
  const adminCount = useMemo(
    () => users.filter((item) => item.role === "admin").length,
    [users],
  );

  const bootstrap = useCallback(async () => {
    setLoading(true);

    try {
      await fetch("/api/auth/bootstrap", { method: "POST" });

      const meResponse = await fetch("/api/auth/me", { cache: "no-store" });
      if (!meResponse.ok) {
        setCurrentUser(null);
        setDocuments([]);
        setUsers([]);
        return;
      }

      const meData = await readJson<{ user: AuthUser }>(meResponse);
      if (!meData?.user) {
        setCurrentUser(null);
        setDocuments([]);
        setUsers([]);
        return;
      }

      setCurrentUser(meData.user);

      const documentsResponse = await fetch("/api/documents", {
        cache: "no-store",
      });
      if (documentsResponse.ok) {
        const documentsData = await readJson<{ documents: DocumentItem[] }>(
          documentsResponse,
        );
        setDocuments(documentsData?.documents ?? []);
      } else {
        setDocuments([]);
      }

      if (meData.user.role === "admin") {
        const usersResponse = await fetch("/api/users", { cache: "no-store" });
        if (usersResponse.ok) {
          const usersData = await readJson<{ users: UserItem[] }>(usersResponse);
          setUsers(usersData?.users ?? []);
        } else {
          setUsers([]);
        }
      } else {
        setUsers([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshAfterAction = useCallback(async () => {
    await bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void bootstrap();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [bootstrap]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginForm),
      });

      const data = await readJson<{ user?: AuthUser; error?: string }>(response);

      if (!response.ok || !data?.user) {
        setNotice({
          type: "error",
          text: data?.error ?? "Unable to log in.",
        });
        return;
      }

      setCurrentUser(data.user);
      setNotice({
        type: "success",
        text: data.user.mustChangePassword
          ? "The initial password is active. Create a new password to continue."
          : "Logged in successfully.",
      });
      await refreshAfterAction();
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(passwordForm),
      });

      const data = await readJson<{ user?: AuthUser; error?: string }>(response);

      if (!response.ok || !data?.user) {
        setNotice({
          type: "error",
          text: data?.error ?? "Unable to update password.",
        });
        return;
      }

      setPasswordForm(initialPassword);
      setCurrentUser(data.user);
      setNotice({ type: "success", text: "Password updated successfully." });
      await refreshAfterAction();
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    setBusy(true);
    setNotice(null);

    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      setDocuments([]);
      setUsers([]);
      setSelectedDocument(null);
      setLoginForm(initialLogin);
      setNotice({ type: "info", text: "Logged out." });
    } finally {
      setBusy(false);
    }
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);

    try {
      if (!uploadForm.file) {
        setNotice({ type: "error", text: "Please choose a PDF file." });
        return;
      }

      const formData = new FormData();
      formData.append("title", uploadForm.title);
      formData.append("description", uploadForm.description);
      formData.append("accessLevel", uploadForm.accessLevel);
      formData.append("file", uploadForm.file);

      const response = await fetch("/api/documents", {
        method: "POST",
        body: formData,
      });

      const data = await readJson<{ document?: DocumentItem; error?: string }>(response);

      if (!response.ok || !data?.document) {
        setNotice({
          type: "error",
          text: data?.error ?? "Unable to upload the PDF.",
        });
        return;
      }

      setUploadForm(initialUpload);
      setNotice({ type: "success", text: "PDF uploaded successfully." });
      await refreshAfterAction();
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userForm),
      });

      const data = await readJson<{ user?: UserItem; error?: string }>(response);

      if (!response.ok || !data?.user) {
        setNotice({
          type: "error",
          text: data?.error ?? "Unable to create the user.",
        });
        return;
      }

      setUserForm(initialUser);
      setNotice({ type: "success", text: "User created successfully." });
      await refreshAfterAction();
    } finally {
      setBusy(false);
    }
  }

  const canManageDocuments = currentUser?.role === "admin" && !lockedForPasswordReset;
  const canManageUsers = currentUser?.role === "admin" && !lockedForPasswordReset;

  return (
    <main className="space-y-10">
      {loading ? (
        <div className="mx-auto w-full max-w-7xl px-6 pt-6 text-sm text-slate-500 lg:px-8">
          Loading portal...
        </div>
      ) : null}

      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 text-white">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_top_left,_rgba(16,185,129,0.45),_transparent_40%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.28),_transparent_35%)]" />
        <div className="relative mx-auto flex min-h-[86vh] w-full max-w-7xl items-center px-6 py-20 lg:px-8">
          <div className="grid w-full gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="space-y-6">
              <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100 backdrop-blur">
                Cosmos Housing Co-operative Society
              </div>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Secure admin login, PDF drive, and access control in one portal.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-200 sm:text-lg">
                The society portal uses MongoDB for storage and Next.js for the
                backend. Admins can log in with the initial credentials,
                change the password on first use, upload PDFs, and manage user
                access levels.
              </p>
              <div className="flex flex-wrap gap-3 text-sm text-slate-200">
                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                  Initial admin: AdminUser
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                  Initial password: AdminPassWord
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">
                  Access levels: 1 to 10
                </span>
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-emerald-950/40 backdrop-blur-xl">
              <div className="grid gap-4 sm:grid-cols-3">
                <StatCard label="Documents" value={String(documentCount)} />
                <StatCard label="Admins" value={String(adminCount || (currentUser?.role === "admin" ? 1 : 0))} />
                <StatCard
                  label="Current level"
                  value={currentUser ? String(currentUser.accessLevel) : "—"}
                />
              </div>
              <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-5 text-sm leading-6 text-emerald-50">
                <p className="font-semibold">How it works</p>
                <p className="mt-2 text-emerald-100/90">
                  Admins upload PDF files into MongoDB GridFS. Users only see
                  files at or below their access level. The first admin login is
                  locked until a new password is created.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold text-slate-900">
              Drive-like society portal
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in, create a password on first use, upload PDFs, and share
              them with users based on access level.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ["Admin authentication", "Initial admin account is seeded automatically."],
                ["PDF storage", "Files are stored in MongoDB GridFS."],
                ["User management", "Admins can add users and set access levels."],
                ["Viewer access", "Users see only permitted documents."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl bg-slate-50 p-4">
                  <div className="font-medium text-slate-900">{title}</div>
                  <div className="mt-1 text-sm leading-6 text-slate-600">
                    {text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            {!currentUser ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-900">
                    Admin login
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Use the initial credentials to sign in for the first time.
                  </p>
                </div>

                <InputField
                  label="Username"
                  value={loginForm.username}
                  onChange={(value) =>
                    setLoginForm((prev) => ({ ...prev, username: value }))
                  }
                />
                <InputField
                  label="Password"
                  type="password"
                  value={loginForm.password}
                  onChange={(value) =>
                    setLoginForm((prev) => ({ ...prev, password: value }))
                  }
                />

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center rounded-2xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busy ? "Signing in..." : "Sign in"}
                </button>
              </form>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-sm uppercase tracking-[0.2em] text-slate-500">
                      Signed in as
                    </div>
                    <h2 className="text-2xl font-semibold text-slate-900">
                      {currentUser.username}
                    </h2>
                    <p className="text-sm text-slate-600">
                      Role: {currentUser.role} · Access level: {currentUser.accessLevel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    disabled={busy}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Logout
                  </button>
                </div>

                {lockedForPasswordReset ? (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                    The initial password is still active. Create a new password
                    before continuing.
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      {currentUser ? (
        <section className="mx-auto w-full max-w-7xl space-y-6 px-6 pb-20 lg:px-8">
          {notice ? <NoticeBar notice={notice} /> : null}

          {lockedForPasswordReset ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold text-slate-900">
                Change the initial password
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                This is required the first time the admin signs in.
              </p>

              <form onSubmit={handlePasswordChange} className="mt-6 grid gap-4 md:grid-cols-3">
                <InputField
                  label="Current password"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(value) =>
                    setPasswordForm((prev) => ({ ...prev, currentPassword: value }))
                  }
                />
                <InputField
                  label="New password"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(value) =>
                    setPasswordForm((prev) => ({ ...prev, newPassword: value }))
                  }
                />
                <InputField
                  label="Confirm password"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(value) =>
                    setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))
                  }
                />
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? "Saving..." : "Save new password"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <MetricCard
                  label="Visible documents"
                  value={String(documentCount)}
                  description="Filtered by your access level"
                />
                <MetricCard
                  label="Your access level"
                  value={String(currentUser.accessLevel)}
                  description="Higher levels can see more PDFs"
                />
                <MetricCard
                  label="Account type"
                  value={currentUser.role.toUpperCase()}
                  description="Admins can upload and manage users"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold text-slate-900">
                        Document library
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        View PDFs that match your access level.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {documents.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                        No documents uploaded yet.
                      </div>
                    ) : (
                      documents.map((document) => (
                        <div
                          key={document.id}
                          className="rounded-2xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:shadow-sm"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-lg font-semibold text-slate-900">
                                  {document.title}
                                </h4>
                                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                  Level {document.accessLevel}
                                </span>
                              </div>
                              <p className="mt-2 text-sm leading-6 text-slate-600">
                                {document.description || "No description provided."}
                              </p>
                              <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                                <span>{document.filename}</span>
                                <span>{formatSize(document.size)}</span>
                                <span>{formatDate(document.createdAt)}</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedDocument(document)}
                              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                              View PDF
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-semibold text-slate-900">
                      Change password
                    </h3>
                    <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
                      <InputField
                        label="Current password"
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(value) =>
                          setPasswordForm((prev) => ({ ...prev, currentPassword: value }))
                        }
                      />
                      <InputField
                        label="New password"
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(value) =>
                          setPasswordForm((prev) => ({ ...prev, newPassword: value }))
                        }
                      />
                      <InputField
                        label="Confirm new password"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(value) =>
                          setPasswordForm((prev) => ({ ...prev, confirmPassword: value }))
                        }
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Update password
                      </button>
                    </form>
                  </div>

                  {canManageDocuments ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">
                        Upload PDF
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Upload society notices, circulars, or reports.
                      </p>

                      <form onSubmit={handleUpload} className="mt-5 space-y-4">
                        <InputField
                          label="Title"
                          value={uploadForm.title}
                          onChange={(value) =>
                            setUploadForm((prev) => ({ ...prev, title: value }))
                          }
                        />
                        <TextAreaField
                          label="Description"
                          value={uploadForm.description}
                          onChange={(value) =>
                            setUploadForm((prev) => ({ ...prev, description: value }))
                          }
                        />
                        <InputField
                          label="Access level"
                          value={uploadForm.accessLevel}
                          onChange={(value) =>
                            setUploadForm((prev) => ({ ...prev, accessLevel: value }))
                          }
                        />
                        <div>
                          <label className="mb-2 block text-sm font-medium text-slate-700">
                            PDF file
                          </label>
                          <input
                            type="file"
                            accept="application/pdf,.pdf"
                            onChange={(event) =>
                              setUploadForm((prev) => ({
                                ...prev,
                                file: event.target.files?.[0] ?? null,
                              }))
                            }
                            className="block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 file:mr-4 file:rounded-full file:border-0 file:bg-emerald-50 file:px-4 file:py-2 file:text-emerald-700"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-2xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Upload PDF
                        </button>
                      </form>
                    </div>
                  ) : null}

                  {canManageUsers ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                      <h3 className="text-xl font-semibold text-slate-900">
                        Add new user
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        Set a temporary password and access level for the user.
                      </p>

                      <form onSubmit={handleCreateUser} className="mt-5 space-y-4">
                        <InputField
                          label="Username"
                          value={userForm.username}
                          onChange={(value) =>
                            setUserForm((prev) => ({ ...prev, username: value }))
                          }
                        />
                        <InputField
                          label="Temporary password"
                          type="password"
                          value={userForm.password}
                          onChange={(value) =>
                            setUserForm((prev) => ({ ...prev, password: value }))
                          }
                        />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <SelectField
                            label="Role"
                            value={userForm.role}
                            onChange={(value) =>
                              setUserForm((prev) => ({
                                ...prev,
                                role: value as "admin" | "user",
                              }))
                            }
                            options={[
                              { label: "User", value: "user" },
                              { label: "Admin", value: "admin" },
                            ]}
                          />
                          <InputField
                            label="Access level"
                            value={userForm.accessLevel}
                            onChange={(value) =>
                              setUserForm((prev) => ({ ...prev, accessLevel: value }))
                            }
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={busy}
                          className="rounded-2xl bg-slate-900 px-5 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Create user
                        </button>
                      </form>

                      <div className="mt-6 space-y-3">
                        <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                          Existing users
                        </h4>
                        <div className="space-y-3">
                          {users.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">
                              No users loaded.
                            </div>
                          ) : (
                            users.map((user) => (
                              <div
                                key={user.id}
                                className="rounded-2xl border border-slate-200 p-4 text-sm text-slate-700"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="font-semibold text-slate-900">
                                    {user.username}
                                  </div>
                                  <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
                                    {user.role}
                                  </div>
                                </div>
                                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                                  <span>Level {user.accessLevel}</span>
                                  <span>
                                    {user.mustChangePassword
                                      ? "Password reset pending"
                                      : "Password active"}
                                  </span>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </>
          )}
        </section>
      ) : null}

      {selectedDocument ? (
        <DocumentModal
          document={selectedDocument}
          onClose={() => setSelectedDocument(null)}
        />
      ) : null}
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-300">
        {label}
      </div>
      <div className="mt-2 text-3xl font-semibold text-white">{value}</div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-sm font-medium text-slate-500">{label}</div>
      <div className="mt-2 text-3xl font-semibold text-slate-900">{value}</div>
      <div className="mt-2 text-sm leading-6 text-slate-600">{description}</div>
    </div>
  );
}

function NoticeBar({ notice }: { notice: NonNullable<Notice> }) {
  const palette = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-rose-200 bg-rose-50 text-rose-900",
    info: "border-sky-200 bg-sky-50 text-sky-900",
  } as const;

  return (
    <div className={`rounded-3xl border px-5 py-4 text-sm ${palette[notice.type]}`}>
      {notice.text}
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function DocumentModal({
  document,
  onClose,
}: {
  document: DocumentItem;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h3 className="text-xl font-semibold text-slate-900">
              {document.title}
            </h3>
            <p className="text-sm text-slate-600">Level {document.accessLevel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>
        <div className="grid flex-1 gap-0 lg:grid-cols-[0.32fr_0.68fr]">
          <div className="border-b border-slate-200 p-6 lg:border-b-0 lg:border-r">
            <p className="text-sm leading-6 text-slate-600">
              {document.description || "No description provided."}
            </p>
            <div className="mt-5 space-y-2 text-sm text-slate-700">
              <div>
                <span className="font-semibold">File:</span> {document.filename}
              </div>
              <div>
                <span className="font-semibold">Size:</span> {formatSize(document.size)}
              </div>
              <div>
                <span className="font-semibold">Uploaded:</span> {formatDate(document.createdAt)}
              </div>
            </div>
          </div>
          <div className="min-h-[60vh] bg-slate-100">
            <iframe
              title={document.title}
              src={`/api/documents/${document.id}`}
              className="h-full min-h-[60vh] w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
