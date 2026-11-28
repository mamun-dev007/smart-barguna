import { Megaphone } from "lucide-react";
import AutoScroll from "./AutoScroll";
import { MAX_VISIBLE_NOTICES, NOTICE_BAR_ITEMS } from "./notices";

export default function NoticeBar() {
  const notices = NOTICE_BAR_ITEMS.slice(0, MAX_VISIBLE_NOTICES);
  if (notices.length === 0) return null;

  return (
    <section className="sb-notice-bar" aria-label="Notices">
      <div className="sb-notice-bar-inner">
        <div className="sb-notice-badge">
          <Megaphone className="sb-nav-icon" aria-hidden="true" />
          <span className="sb-notice-label">NOTICE</span>
          {notices.some((notice) => notice.isSampleData) ? (
            <span className="sb-notice-sample">Sample</span>
          ) : null}
        </div>
        <AutoScroll label="Latest notices">
          <ul className="sb-notice-list">
            {notices.map((notice) => (
              <li
                key={notice.id}
                className="sb-notice-item"
                title={notice.isSampleData ? "Sample notice data" : undefined}
              >
                <span className="sb-notice-title" lang="bn">
                  {notice.title}
                </span>
                {notice.detail ? (
                  <span className="sb-notice-detail" lang="bn">
                    {" — "}
                    {notice.detail}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </AutoScroll>
      </div>
    </section>
  );
}
