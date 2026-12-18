import { useState } from "react";

const AVATAR_COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

function getAvatarColor(name) {
  if (!name) return AVATAR_COLORS[0];
  const code = name.trim().charCodeAt(0);
  return AVATAR_COLORS[code % AVATAR_COLORS.length];
}

function PostCard({ post, onLike, onAddComment, onRepost }) {
  console.log("Render PostCard:", post.id);

  const [showComments, setShowComments] = useState(false);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentError, setCommentError] = useState("");

  const comments = post.comments || [];
  const isPrivate = post.visibility === "private";
  const avatarLetter = post.author
    ? post.author.trim().charAt(0).toUpperCase()
    : "?";

  function handleCommentSubmit(e) {
    e.preventDefault();
    const cleanText = commentText.trim();
    const cleanAuthor = commentAuthor.trim() || "Bạn";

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
    <article className="post-card">
      {post.repostedBy && (
        <div className="repost-banner">
          🔁 <strong>{post.repostedBy}</strong> đã đăng lại
        </div>
      )}
      <div className="post-meta">
        <div className="post-author-info">
          <div
            className="post-avatar"
            style={{ backgroundColor: getAvatarColor(post.author) }}
          >
            {avatarLetter}
          </div>
          <div>
            <div className="post-author-line">
              <strong>{post.author}</strong>
              {post.topic && <span className="topic-badge">{post.topic}</span>}
            </div>
            <span className="post-time">
              {post.time} ·{" "}
              <span className={isPrivate ? "visibility-private" : ""}>
                {isPrivate ? "Riêng tư" : "Công khai"}
              </span>
            </span>
          </div>
        </div>
      </div>

      <p className="post-content">{post.content}</p>

      {post.image && (
        <div className="post-image-wrap">
          <img
            src={post.image}
            alt={`Ảnh bài viết của ${post.author}`}
            className="post-image"
          />
        </div>
      )}

      <div className="post-actions">
        <div className="post-action-buttons">
          <button
            type="button"
            className={post.isLiked ? "like-btn liked" : "like-btn"}
            onClick={() => onLike(post.id)}
          >
            {post.isLiked ? "♥ Đã thích" : "♡ Thích"}
          </button>
          <button
            type="button"
            className="comment-toggle-btn"
            onClick={() => setShowComments((prev) => !prev)}
          >
            Bình luận ({comments.length})
          </button>
          <button
            type="button"
            className="repost-btn"
            onClick={() => onRepost(post)}
          >
            🔁 Đăng lại ({post.reposts || 0})
          </button>
        </div>
        <span className="like-count">{post.likes} lượt thích</span>
      </div>

      {showComments && (
        <div className="comments-section">
          {comments.length === 0 ? (
            <p className="comment-empty">Chưa có bình luận nào.</p>
          ) : (
            <div className="comment-list">
              {comments.map((comment) => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-avatar">
                    {comment.author.charAt(0).toUpperCase()}
                  </div>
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
              placeholder="Tên (mặc định: Bạn)"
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
