import React, { useState } from "react";
import { UserSession } from "../types";

interface ProfileSettingsModalProps {
  session: UserSession;
  geminiKey: string;
  onSaveProfile: (updated: UserSession, nextGeminiKey: string) => void;
  onClose: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  session,
  geminiKey,
  onSaveProfile,
  onClose
}) => {
  const [section, setSection] = useState<"profile" | "notifications">("profile");
  const [name, setName] = useState(session.name);
  const [title, setTitle] = useState(session.title);
  const [department, setDepartment] = useState(session.department);
  const [location, setLocation] = useState(session.location);
  const [timezone, setTimezone] = useState(session.timezone);
  const [availabilityStatus, setAvailabilityStatus] = useState(session.availabilityStatus);
  const [bio, setBio] = useState(session.bio);
  const [prefs, setPrefs] = useState({ ...session.notificationPrefs });
  const [apiKeyInput, setApiKeyInput] = useState(geminiKey);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(
      {
        ...session,
        name: name.trim() || session.name,
        title: title.trim() || session.title,
        department: department.trim() || session.department,
        location,
        timezone,
        availabilityStatus,
        bio: bio.trim(),
        notificationPrefs: prefs
      },
      apiKeyInput.trim()
    );
  };

  return (
    <div className="modal-backdrop open" onClick={onClose}>
      <div
        className="modal-card"
        style={{ width: "min(620px, 94vw)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="panel-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span className="panel-title">Profile &amp; Workspace Settings</span>
            <span className={`role-badge role-badge-${session.role.toLowerCase()}`}>
              {session.role}
            </span>
          </div>
          <button className="btn btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="profile-tabs-bar">
          <button
            type="button"
            className={`profile-subtab ${section === "profile" ? "active" : ""}`}
            onClick={() => setSection("profile")}
          >
            Profile Details
          </button>
          <button
            type="button"
            className={`profile-subtab ${section === "notifications" ? "active" : ""}`}
            onClick={() => setSection("notifications")}
          >
            Alerts &amp; Integrations
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSave}>
          {section === "profile" ? (
            <>
              <div className="two-field-row">
                <div className="form-field">
                  <label>Full name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label>Role title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
              </div>

              <div className="two-field-row">
                <div className="form-field">
                  <label>Practice / Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <label>Availability status</label>
                  <select
                    value={availabilityStatus}
                    onChange={(e) =>
                      setAvailabilityStatus(
                        e.target.value as UserSession["availabilityStatus"]
                      )
                    }
                  >
                    <option value="Available">Available</option>
                    <option value="In Delivery">In Delivery</option>
                    <option value="Reviewing">Reviewing Candidates</option>
                  </select>
                </div>
              </div>

              <div className="two-field-row">
                <div className="form-field">
                  <label>Location</label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  >
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Pune">Pune</option>
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="Toronto">Toronto</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Timezone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    <option value="IST (UTC+5:30)">IST (UTC+5:30)</option>
                    <option value="GMT (UTC+0)">GMT (UTC+0)</option>
                    <option value="EST (UTC-5)">EST (UTC-5)</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Profile bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
            </>
          ) : (
            <>
              <div className="prefs-list">
                <label className="toggle-line pref-row">
                  <span>
                    <strong>Role match alerts</strong>
                    <div className="filter-hint">Notify when new high-fit matches appear</div>
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.roleMatchAlerts}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, roleMatchAlerts: e.target.checked }))
                    }
                  />
                </label>

                <label className="toggle-line pref-row">
                  <span>
                    <strong>Pipeline &amp; assignment updates</strong>
                    <div className="filter-hint">Shortlist, interview, and assignment changes</div>
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.pipelineUpdates}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, pipelineUpdates: e.target.checked }))
                    }
                  />
                </label>

                <label className="toggle-line pref-row">
                  <span>
                    <strong>Direct message notifications</strong>
                    <div className="filter-hint">Incoming messages from HR, DMs, or talent</div>
                  </span>
                  <input
                    type="checkbox"
                    checked={prefs.directMessages}
                    onChange={(e) =>
                      setPrefs((p) => ({ ...p, directMessages: e.target.checked }))
                    }
                  />
                </label>
              </div>

              <div className="form-field">
                <label>Summary digest frequency</label>
                <select
                  value={prefs.digestFrequency}
                  onChange={(e) =>
                    setPrefs((p) => ({
                      ...p,
                      digestFrequency: e.target.value as "realtime" | "daily" | "weekly"
                    }))
                  }
                >
                  <option value="realtime">Real-time</option>
                  <option value="daily">Daily digest</option>
                  <option value="weekly">Weekly summary</option>
                </select>
              </div>

              <div className="form-field" style={{ marginTop: 6 }}>
                <label>Optional Gemini API Key (browser only)</label>
                <input
                  type="password"
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="Optional key for drafting staffing notes"
                />
              </div>
            </>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              paddingTop: 8,
              borderTop: "1px solid var(--border-light)"
            }}
          >
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
