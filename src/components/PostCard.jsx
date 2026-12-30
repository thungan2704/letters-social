import { useState } from "react";
import UserAvatar from "./UserAvatar";

function PostCard({
  post,
  isFeatured,
  currentUserName,
  onLike,
  onAddComment,
  onRepost,
  onToggleSave,
  onDelete,
}) {
  console.log("Render PostCard:", post.id);

  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(
    (post.comments || []).length > 0
  );
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  const isLongPost = post.content.length > 120;
  const comments = post.comments || [];
  const isPrivate = post.visibility === "private";

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleanText = commentText.trim();
    const cleanAuthor = commentAuthor.trim() || currentUserName || "Bạn";

    if (!cleanText) {
      setCommentError("Vui lòng nhập nội dung bình luận.");
      return;
    }

    onAddComment(post.id, {
      author: cleanAuthor,
      content: cleanText,
    });

    setCommentAuthor("");
    setCommentText("");
    setCommentError("");
    setShowComments(true);

    alert("Bình luận thành công!");
  }

  return (
    <article className={isFeatured ? "post-card featured" : "post-card"}>
      {post.repostedBy && (
        <div className="repost-banner">
          🔁 <strong>{post.repostedBy}</strong> đã đăng lại
        </div>
      )}

      <div className="post-meta">
        <div className="post-author-info">
          <UserAvatar name={post.author} className="post-avatar" />
          <div>
            <div className="post-author-line">
              <strong>{post.author}</strong>
              {post.topic && <span className="topic-badge">{post.topic}</span>}
              {isFeatured && (
                <span className="featured-badge">🔥 Nổi bật</span>
              )}
            </div>
            <span className="post-time">
              {post.time} ·{" "}
              <span className={isPrivate ? "visibility-private" : ""}>
                {isPrivate ? "Riêng tư" : "Công khai"}
              </span>
            </span>
          </div>
        </div>

        <button
          type="button"
          className="delete-post-btn"
          title="Xóa bài viết"
          onClick={() => onDelete(post.id)}
        >
          ✕
        </button>
      </div>

      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : post.content.slice(0, 120) + "..."}
      </p>
      {isLongPost && (
        <button
          type="button"
          className="read-more-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      {post.image && (
        <div className="post-image-wrap">
          <img
            src={post.image}
            alt={`Ảnh bài viết của ${post.author}`}
            className="post-image"
          />
        </div>
      )}

      {post.location && (
        <p
          className="post-location"
          title={
            typeof post.location.lat === "number" &&
            typeof post.location.lng === "number"
              ? `${post.location.lat.toFixed(5)}, ${post.location.lng.toFixed(5)}`
              : undefined
          }
        >
          📍{" "}
          {post.location.address ? (
            <span>{post.location.address}</span>
          ) : (
            <span>
              Vị trí đã ghim
              {typeof post.location.lat === "number" &&
                typeof post.location.lng === "number" && (
                  <span className="post-location-coords">
                    {" "}
                    ({post.location.lat.toFixed(5)},{" "}
                    {post.location.lng.toFixed(5)})
                  </span>
                )}
            </span>
          )}
        </p>
      )}

      <div className="post-actions">
        <div className="post-action-buttons">
          <button
            type="button"
            className={post.liked ? "like-btn liked" : "like-btn"}
            onClick={() => onLike(post.id)}
          >
            {post.liked ? "♥ Đã thích" : "♡ Thích"} ({post.likes})
          </button>
          <button
            type="button"
            className="comment-toggle-btn"
            onClick={() => setShowComments((prev) => !prev)}
          >
            💬 Bình luận ({comments.length})
          </button>
          <button
            type="button"
            className="repost-btn"
            onClick={() => onRepost(post)}
          >
            🔁 Đăng lại ({post.reposts || 0})
          </button>
          <button
            type="button"
            className={post.saved ? "save-btn saved" : "save-btn"}
            onClick={() => onToggleSave(post.id)}
          >
            {post.saved ? "🔖 Đã lưu" : "🔖 Lưu"}
          </button>
        </div>
      </div>

      {showComments && (
        <div className="comments-section">
          {comments.length === 0 ? (
            <p className="comment-empty">Chưa có bình luận nào.</p>
          ) : (
            <div className="comment-list">
              {comments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  <UserAvatar
                    name={comment.author}
                    className="comment-avatar"
                  />
                  <div className="comment-bubble">
                    <div className="comment-header">
                      <strong>{comment.author}</strong>
                      <span>{comment.time}</span>
                    </div>
                    <p>{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleCommentSubmit} className="comment-form">
            <input
              type="text"
              className="comment-author-input"
              placeholder={`Tên (mặc định: ${currentUserName || "Bạn"})`}
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
            />
            <input
              type="text"
              className="comment-text-input"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError("");
              }}
            />
            <button type="submit" className="comment-submit-btn">
              Gửi
            </button>
          </form>
          {commentError && <small className="error-text">{commentError}</small>}
        </div>
      )}
    </article>
  );
}

export default PostCard;
