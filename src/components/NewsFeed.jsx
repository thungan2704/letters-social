import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike, onAddComment, onRepost }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.length === 0 ? (
        <div className="empty-feed-card">
          <p>Không tìm thấy bài viết nào phù hợp.</p>
        </div>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            onAddComment={onAddComment}
            onRepost={onRepost}
          />
        ))
      )}
    </section>
  );
}
export default NewsFeed;
