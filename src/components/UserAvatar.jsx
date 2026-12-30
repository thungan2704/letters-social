import avatarThuNgan from "../assets/avatar-thungan.jpg";
import avatarMinhAnh from "../assets/avatar-minhanh.jpg";
import avatarQuocBao from "../assets/avatar-quocbao.jpg";
import avatarHoaiNam from "../assets/avatar-hoainam.jpg";

const AVATAR_COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

const MEMBER_AVATARS = {
  "thu ngân": avatarThuNgan,
  "nguyễn minh anh": avatarMinhAnh,
  "trần quốc bảo": avatarQuocBao,
  "lê hoài nam": avatarHoaiNam,
};

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  const code = name.trim().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function getMemberAvatar(name) {
  if (!name) return "";
  return MEMBER_AVATARS[name.trim().toLowerCase()] || "";
}

function UserAvatar({ name, className = "post-avatar" }) {
  const displayName = name?.trim() || "?";
  const avatarSrc = getMemberAvatar(displayName);

  if (avatarSrc) {
    return (
      <img
        src={avatarSrc}
        alt={`Ảnh đại diện của ${displayName}`}
        className={`${className} avatar-img`}
      />
    );
  }

  return (
    <div
      className={className}
      style={{ backgroundColor: getAvatarColor(displayName) }}
    >
      {displayName.charAt(0).toUpperCase()}
    </div>
  );
}

export default UserAvatar;
