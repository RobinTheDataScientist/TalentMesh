import React, { useState } from "react";
import { DEMO_ACCOUNTS } from "../data/workspaceData";
import { DemoAccount, UserSession } from "../types";

interface LoginViewProps {
  onLogin: (session: UserSession) => void;
}

function toSession(acc: DemoAccount): UserSession {
  return {
    id: acc.id,
    name: acc.name,
    email: acc.email,
    title: acc.title,
    role: acc.role,
    department: acc.department,
    location: acc.location,
    timezone: acc.timezone,
    bio: acc.bio,
    linkedEmployeeId: acc.linkedEmployeeId,
    availabilityStatus: acc.availabilityStatus,
    notificationPrefs: { ...acc.notificationPrefs }
  };
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [selectedAccount, setSelectedAccount] = useState<DemoAccount>(DEMO_ACCOUNTS[0]);
  const [email, setEmail] = useState(DEMO_ACCOUNTS[0].email);
  const [password, setPassword] = useState(DEMO_ACCOUNTS[0].password);
  const [error, setError] = useState<string | null>(null);

  const handleSelectRole = (acc: DemoAccount) => {
    setSelectedAccount(acc);
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const matched = DEMO_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === normalizedEmail && a.password === password
    );
    if (!matched) {
      setError("Invalid email or password. Select a role card or use the demo credentials.");
      return;
    }
    setError(null);
    onLogin(toSession(matched));
  };

  return (
    <div className="login-shell">
      <div className="login-split">
        {/* Left: Role Overview & Selection */}
        <div className="login-aside">
          <div className="login-brand-tag">ENTERPRISE WORKFORCE PLATFORM</div>
          <h1 className="login-hero-title">TalentMesh</h1>
          <p className="login-hero-copy">
            Choose a workspace role to explore skill-graph matching, profile preferences,
            notifications, and team messaging.
          </p>

          <div className="login-roles-stack">
            {DEMO_ACCOUNTS.map((acc) => {
              const isSelected = selectedAccount.id === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  className={`login-role-card selectable ${isSelected ? "active" : ""}`}
                  onClick={() => handleSelectRole(acc)}
                >
                  <div className="login-role-header">
                    <span className={`role-badge role-badge-${acc.role.toLowerCase()}`}>
                      {acc.roleLabel}
                    </span>
                    <span className="login-role-name">{acc.name}</span>
                  </div>
                  <div className="login-role-summary">{acc.summary}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Sign-In Form */}
        <div className="login-panel">
          <div className="login-form-header">
            <h2>Sign in as {selectedAccount.roleLabel}</h2>
            <p>{selectedAccount.title} · {selectedAccount.department}</p>
          </div>

          <ul className="role-perm-preview">
            {selectedAccount.permissions.map((perm) => (
              <li key={perm}>{perm}</li>
            ))}
          </ul>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="loginEmail">Work email</label>
              <input
                id="loginEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter demo email"
              />
            </div>

            <div className="form-field">
              <label htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </div>

            {error && <div className="login-error">{error}</div>}

            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-lg" style={{ flex: 1 }}>
                Sign in
              </button>
              <button
                type="button"
                className="btn btn-outline-dark btn-lg"
                onClick={() => onLogin(toSession(selectedAccount))}
              >
                Quick Demo Login
              </button>
            </div>
          </form>

          <div className="demo-cred-box">
            <div className="demo-cred-row">
              <span>Selected:</span> <code>{selectedAccount.email}</code> /{" "}
              <code>{selectedAccount.password}</code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
