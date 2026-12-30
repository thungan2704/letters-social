import UserAvatar from "./UserAvatar";

function Header({ searchText, onSearchChange, totalPosts, currentUser }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <span className="header-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" fill="none" className="header-logo-svg">
              <defs>
                <linearGradient
                  id="header-ls-bg"
                  x1="4"
                  y1="2"
                  x2="44"
                  y2="46"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#f43f5e" />
                  <stop offset="100%" stopColor="#be123c" />
                </linearGradient>
              </defs>
              <rect width="48" height="48" rx="13" fill="url(#header-ls-bg)" />
              <rect x="10" y="14" width="28" height="20" rx="4" fill="#ffffff" />
              <path
                d="M11.5 16L24 25.2L36.5 16"
                stroke="#e11d48"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 32L19 25.8M35.5 32L29 25.8"
                stroke="#fda4af"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <h1>Letters Social</h1>
            <p className="header-subtitle">Bảng tin lớp Ứng dụng Web</p>
          </div>
        </div>

        <div className="header-search">
          <span className="header-search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="text"
            className="header-search-input"
            placeholder="Tìm bài viết hoặc tên tác giả..."
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="header-right">
          <span className="header-count-pill">{totalPosts} bài viết</span>
          {currentUser ? (
            <div className="header-user-chip" title="Tài khoản đang đăng nhập">
              <UserAvatar
                name={currentUser.name}
                className="header-user-avatar"
              />
              <span className="header-user-name">{currentUser.name}</span>
            </div>
          ) : (
            <span className="header-guest-chip">Khách</span>
          )}
        </div>
      </div>
    </header>
  );
}
export default Header;
