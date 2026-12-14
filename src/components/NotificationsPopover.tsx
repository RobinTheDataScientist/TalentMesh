import React from "react";
import { AppNotification } from "../types";

interface NotificationsPopoverProps {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onSelectNotification: (notif: AppNotification) => void;
  onClose: () => void;
}

export const NotificationsPopover: React.FC<NotificationsPopoverProps> = ({
  notifications,
  onMarkAllRead,
  onSelectNotification,
  onClose
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="notif-popover" onClick={(e) => e.stopPropagation()}>
      <div className="notif-header">
        <div>
          <strong>Notifications</strong>
          {unreadCount > 0 && (
            <span className="notif-unread-pill">{unreadCount} new</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {unreadCount > 0 && (
            <button className="btn btn-sm btn-quiet" onClick={onMarkAllRead}>
              Mark all read
            </button>
          )}
          <button className="btn btn-sm btn-quiet" onClick={onClose}>
            ×
          </button>
        </div>
      </div>

      <div className="notif-list">
        {notifications.length === 0 ? (
          <div className="notif-empty">No notifications right now.</div>
        ) : (
          notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`notif-item ${n.read ? "read" : "unread"}`}
              onClick={() => onSelectNotification(n)}
            >
              <div className="notif-item-top">
                <span className={`notif-cat notif-cat-${n.category}`}>
                  {n.category}
                </span>
                <span className="notif-time">{n.timeLabel}</span>
              </div>
              <div className="notif-title">{n.title}</div>
              <div className="notif-body">{n.body}</div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};
