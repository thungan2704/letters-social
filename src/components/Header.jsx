function Header({ searchText, onSearchChange, totalPosts }) {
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
        </div>
      </div>
    </header>
  );
}
export default Header;
