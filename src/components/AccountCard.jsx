import { useState } from "react";
import UserAvatar from "./UserAvatar";

function AccountCard({
  currentUser,
  myPostCount,
  onLogin,
  onUpdateProfile,
  onLogout,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [nameInput, setNameInput] = useState(
    currentUser ? currentUser.name : ""
  );
  const [bioInput, setBioInput] = useState(currentUser ? currentUser.bio : "");
  const [error, setError] = useState("");

  function handleSave(e) {
    e.preventDefault();
    const cleanName = nameInput.trim();
    const cleanBio = bioInput.trim() || "Thành viên Letters Social";

    if (cleanName.length < 2) {
      setError("Tên hiển thị phải có ít nhất 2 ký tự.");
      return;
    }

    if (currentUser) {
      onUpdateProfile({ name: cleanName, bio: cleanBio });
      setIsEditing(false);
    } else {
      onLogin({ name: cleanName, bio: cleanBio });
    }
    setError("");
  }

  function handleStartEdit() {
    setNameInput(currentUser.name);
    setBioInput(currentUser.bio);
    setError("");
    setIsEditing(true);
  }

  function handleLogoutClick() {
    setIsEditing(false);
    setNameInput("");
    setBioInput("");
    setError("");
    onLogout();
  }

  if (!currentUser) {
    return (
      <div className="sidebar-card account-card">
        <h3>Tài khoản</h3>
        <p className="account-guest-note">
          Đăng nhập nhanh để dùng tên của bạn khi đăng bài và bình luận.
        </p>
        <form onSubmit={handleSave} className="account-form">
          <input
            type="text"
            className="account-input"
            placeholder="Nhập tên của bạn..."
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError("");
            }}
          />
          <input
            type="text"
            className="account-input"
            placeholder="Giới thiệu ngắn (tùy chọn)"
            value={bioInput}
            onChange={(e) => setBioInput(e.target.value)}
          />
          {error && <small className="error-text">{error}</small>}
          <button type="submit" className="account-primary-btn">
            Đăng nhập
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="sidebar-card account-card">
      <div className="account-profile-top">
        <UserAvatar name={currentUser.name} className="account-avatar" />
        <div className="account-profile-info">
          <strong>{currentUser.name}</strong>
          <span>{currentUser.bio}</span>
        </div>
      </div>

      <div className="account-meta-row">
        <span className="account-status-badge">● Đang hoạt động</span>
        <span className="account-post-count">{myPostCount} bài viết</span>
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} className="account-form">
          <input
            type="text"
            className="account-input"
            placeholder="Tên hiển thị..."
            value={nameInput}
            onChange={(e) => {
              setNameInput(e.target.value);
              if (error) setError("");
            }}
          />
          <input
            type="text"
            className="account-input"
            placeholder="Giới thiệu ngắn..."
            value={bioInput}
            onChange={(e) => setBioInput(e.target.value)}
          />
          {error && <small className="error-text">{error}</small>}
          <div className="account-actions">
            <button type="submit" className="account-save-btn">
              Lưu
            </button>
            <button
              type="button"
              className="account-cancel-btn"
              onClick={() => {
                setIsEditing(false);
                setError("");
              }}
            >
              Hủy
            </button>
          </div>
        </form>
      ) : (
        <div className="account-actions">
          <button
            type="button"
            className="account-edit-btn"
            onClick={handleStartEdit}
          >
            Sửa hồ sơ
          </button>
          <button
            type="button"
            className="account-logout-btn"
            onClick={handleLogoutClick}
          >
            Đăng xuất
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountCard;
