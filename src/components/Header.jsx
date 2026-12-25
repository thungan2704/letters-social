function Header({ searchText, onSearchChange, totalPosts, currentUser }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <span className="header-mark">L</span>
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
              <span className="header-user-avatar">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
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
