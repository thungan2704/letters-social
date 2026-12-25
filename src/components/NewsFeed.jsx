import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  topPostId,
  currentUserName,
  onLike,
  onAddComment,
  onRepost,
  onToggleSave,
  onDelete,
}) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <p className="empty-feed">Chưa có bài viết nào. Hãy đăng bài đầu tiên!</p>
    );
  }

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          isFeatured={post.id === topPostId}
          currentUserName={currentUserName}
          onLike={onLike}
          onAddComment={onAddComment}
          onRepost={onRepost}
          onToggleSave={onToggleSave}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
export default NewsFeed;
