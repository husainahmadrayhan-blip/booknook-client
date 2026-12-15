"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type Row = Record<string, any>;

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function DataPanel({
  title,
  endpoint,
  kind,
}: {
  title: string;
  endpoint: string;
  kind: "applications" | "tuitions" | "applicants" | "users" | "adminTuitions" | "payments" | "saved";
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("Loading...");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Row>({});

  async function load() {
    const token = localStorage.getItem("ml_token");
    if (!token) {
      location.href = "/sign-in";
      return;
    }

    try {
      const response = await fetch(api + endpoint, {
        headers: { Authorization: "Bearer " + token },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load data");
      setRows(Array.isArray(data) ? data : []);
      setMsg("");
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Could not load data");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function action(url: string, method: string, body?: Row) {
    const token = localStorage.getItem("ml_token");
    const response = await fetch(api + url, {
      method,
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();

    if (!response.ok) {
      setMsg(data.message || "Action failed");
      toast.error(data.message || "Action failed");
      return false;
    }

    toast.success("Changes saved");
    await load();
    return true;
  }

  function beginEdit(row: Row) {
    setEditingId(row._id);
    setDraft({
      title: row.title || "",
      subject: row.subject || "",
      classLevel: row.classLevel || "",
      mode: row.mode || "Online",
      location: row.location || "",
      monthlyFee: row.monthlyFee ?? 0,
      daysPerWeek: row.daysPerWeek ?? 3,
      bannerImage: row.bannerImage || "",
      description: row.description || "",
    });
    setMsg("");
  }

  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingId) return;

    const body = {
      ...draft,
      monthlyFee: Number(draft.monthlyFee),
      daysPerWeek: Number(draft.daysPerWeek),
    };
    const saved = await action("/api/tutor/tuitions/" + editingId, "PATCH", body);
    if (saved) {
      setEditingId(null);
      setDraft({});
    }
  }

  const fields =
    kind === "applications"
      ? ["tuitionTitle", "tutorEmail", "monthlyFee", "appliedAt", "status"]
      : kind === "tuitions" || kind === "adminTuitions"
        ? ["title", "subject", "classLevel", "mode", "monthlyFee", "approvalStatus", "isActive"]
        : kind === "applicants"
          ? ["studentName", "studentEmail", "studentPhone", "tuitionTitle", "preferredSchedule", "status"]
          : kind === "users"
            ? ["name", "email", "role", "plan"]
            : kind === "payments"
              ? ["userEmail", "userRole", "planName", "amount", "currency", "paymentStatus", "paidAt"]
              : ["title", "subject", "classLevel", "monthlyFee"];

  return (
    <main className="page container">
      <span className="eyebrow">MANAGE YOUR ACTIVITY</span>
      <h1 className="page-title" style={{ marginTop: 12 }}>{title}</h1>
      {msg && <p className="muted">{msg}</p>}

      <div className="table-wrap" style={{ marginTop: 25 }}>
        <table>
          <thead>
            <tr>
              {fields.map((field) => <th key={field}>{field}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row._id || index}>
                {fields.map((field) => (
                  <td key={field}>
                    {field === "monthlyFee" || field === "amount" ? "৳" : ""}
                    {String(row[field] ?? "—").slice(0, 48)}
                  </td>
                ))}
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {kind === "applications" && row.status === "pending" && (
                      <button className="btn secondary" onClick={() => action("/api/student/applications/" + row._id, "DELETE")}>
                        Cancel
                      </button>
                    )}

                    {kind === "applicants" && row.status === "pending" && (
                      <>
                        <button className="btn" onClick={() => action("/api/tutor/applications/" + row._id, "PATCH", { status: "accepted" })}>
                          Accept
                        </button>
                        <button className="btn secondary" onClick={() => action("/api/tutor/applications/" + row._id, "PATCH", { status: "rejected" })}>
                          Reject
                        </button>
                      </>
                    )}

                    {kind === "tuitions" && (
                      <>
                        <button className="btn secondary" onClick={() => beginEdit(row)}>
                          Edit details
                        </button>
                        <button className="btn secondary" onClick={() => action("/api/tutor/tuitions/" + row._id, "PATCH", { isActive: !row.isActive })}>
                          {row.isActive ? "Close" : "Activate"}
                        </button>
                        <button className="btn secondary" onClick={() => action("/api/tutor/tuitions/" + row._id, "DELETE")}>
                          Delete
                        </button>
                      </>
                    )}

                    {kind === "saved" && (
                      <button className="btn secondary" onClick={() => action("/api/student/saved/" + row._id, "POST")}>
                        Remove saved
                      </button>
                    )}

                    {kind === "adminTuitions" && row.approvalStatus === "pending" && (
                      <>
                        <button className="btn" onClick={() => action("/api/admin/tuitions/" + row._id + "/review", "PATCH", { approvalStatus: "approved" })}>
                          Approve
                        </button>
                        <button className="btn secondary" onClick={() => action("/api/admin/tuitions/" + row._id + "/review", "PATCH", { approvalStatus: "rejected" })}>
                          Reject
                        </button>
                      </>
                    )}

                    {kind === "users" && (
                      <select
                        className="search"
                        defaultValue={row.role}
                        onChange={(event) => action("/api/admin/users/" + row._id + "/role", "PATCH", { role: event.target.value })}
                      >
                        <option value="student">student</option>
                        <option value="tutor">tutor</option>
                        <option value="admin">admin</option>
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!msg && !rows.length && <p className="muted">No records yet.</p>}

      {kind === "tuitions" && editingId && (
        <form className="form card" style={{ marginTop: 24 }} onSubmit={saveEdit}>
          <div className="split">
            <h2 style={{ margin: 0 }}>Edit tuition details</h2>
            <button type="button" className="btn secondary" onClick={() => setEditingId(null)}>
              Cancel
            </button>
          </div>

          <div className="grid">
            <div className="field">
              <label>Title</label>
              <input required minLength={4} value={draft.title || ""} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
            </div>
            <div className="field">
              <label>Subject</label>
              <input required value={draft.subject || ""} onChange={(event) => setDraft({ ...draft, subject: event.target.value })} />
            </div>
            <div className="field">
              <label>Class level</label>
              <input required value={draft.classLevel || ""} onChange={(event) => setDraft({ ...draft, classLevel: event.target.value })} />
            </div>
            <div className="field">
              <label>Mode</label>
              <select value={draft.mode || "Online"} onChange={(event) => setDraft({ ...draft, mode: event.target.value })}>
                <option>Online</option>
                <option>Offline</option>
              </select>
            </div>
            <div className="field">
              <label>Location</label>
              <input value={draft.location || ""} onChange={(event) => setDraft({ ...draft, location: event.target.value })} />
            </div>
            <div className="field">
              <label>Monthly fee (BDT)</label>
              <input type="number" min="1" required value={draft.monthlyFee ?? ""} onChange={(event) => setDraft({ ...draft, monthlyFee: event.target.value })} />
            </div>
            <div className="field">
              <label>Days per week</label>
              <input type="number" min="1" max="7" required value={draft.daysPerWeek ?? ""} onChange={(event) => setDraft({ ...draft, daysPerWeek: event.target.value })} />
            </div>
            <div className="field">
              <label>Banner image URL</label>
              <input type="url" value={draft.bannerImage || ""} onChange={(event) => setDraft({ ...draft, bannerImage: event.target.value })} />
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea required minLength={20} rows={4} value={draft.description || ""} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </div>
          <button className="btn">Save tuition changes</button>
        </form>
      )}
    </main>
  );
}
