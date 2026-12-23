import { useState } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { Composer } from "./composer";
import { Heading } from "./heading";
import type { Post, PostChange } from "./model";
import { isActive, mergePostChange, postPath } from "./model";
import { PostCard } from "./post";
import { PageRows } from "./post-rows";
import { usePostPages, useQuery } from "./requests";
import { Icon, Loading, Message } from "./ui";

function Thread({
  post,
  user,
  changePost,
}: {
  post: Post;
  user: User | null;
  changePost: (change: PostChange) => void;
}) {
  const auth = Boolean(user);
  const endpoint = postPath(post.id);
  const replies = usePostPages(`${endpoint}/replies`, auth, true);
  const [freshReplyIds, setFreshReplyIds] = useState<Set<string>>(() => new Set());
  const ancestors = useQuery<{ ancestors: Post[] }>(
    isActive(post) && post.parentId ? `${endpoint}/ancestors` : undefined,
    auth,
  );
  const ancestorPosts = ancestors.data?.ancestors ?? [];
  function change(value: PostChange) {
    changePost(value);
    replies.apply(value);
    ancestors.setData((current) =>
      current
        ? {
            ancestors: current.ancestors.flatMap(
              (item) => mergePostChange(item, value, true) ?? [],
            ),
          }
        : undefined,
    );
  }
  return (
    <>
      {ancestors.loading && <Loading label="Đang tải bài trước đó…" />}
      {ancestors.error && (
        <div className="social-ancestor-notice">
          <p role="status">Không tải được bài trước đó.</p>
          <Button className="button" type="button" onClick={ancestors.reload}>
            Thử lại
          </Button>
        </div>
      )}
      {ancestorPosts.length > 0 && (
        <ol className="social-post-list social-ancestors" aria-label="Bài viết trước đó">
          {ancestorPosts.map((item) => (
            <li key={item.id}>
              <PostCard post={item} user={user} change={change} threaded />
            </li>
          ))}
        </ol>
      )}
      <PostCard post={post} user={user} change={change} featured threaded />
      <section
        className="social-thread"
        id="social-replies"
        aria-labelledby="social-replies-heading"
      >
        <h2 id="social-replies-heading">Trả lời</h2>
        {isActive(post) &&
          !post.repostOfId &&
          (user ? (
            <Composer
              user={user}
              placement={{ parentId: post.id }}
              inline
              onCreated={(reply) => {
                setFreshReplyIds((current) => new Set(current).add(reply.id));
                replies.prepend(reply);
                changePost({ id: post.id, kind: "reply" });
              }}
            />
          ) : (
            <div className="social-guest-note">
              <span>Bạn muốn tham gia cuộc trò chuyện?</span>
              <a href="/login">
                Đăng nhập <Icon name="arrow" />
              </a>
            </div>
          ))}
        <PageRows
          pages={replies}
          user={user}
          empty="Chưa có lời trả lời"
          hint={
            isActive(post) && !post.repostOfId ? "Bạn có thể mở đầu cuộc trò chuyện." : undefined
          }
          change={change}
          threaded
          freshIds={freshReplyIds}
        />
      </section>
    </>
  );
}

function PostDetail({ id, user }: { id: string; user: User | null }) {
  const query = useQuery<Post>(postPath(id), Boolean(user));
  return (
    <>
      <Heading title="Bài viết" back="/" />
      {query.loading ? (
        <Loading />
      ) : query.error ? (
        <Message
          title="Không mở được bài viết"
          error
          action={
            <Button className="button" type="button" onClick={query.reload}>
              Thử lại
            </Button>
          }
        >
          {query.error}
        </Message>
      ) : (
        query.data && (
          <Thread
            post={query.data}
            user={user}
            changePost={(change) =>
              query.setData((current) =>
                current ? (mergePostChange(current, change, true) ?? undefined) : undefined,
              )
            }
          />
        )
      )}
    </>
  );
}

export function DetailScreen({ postId, user }: { postId: string; user: User | null }) {
  return (
    <div className="social-slice">
      <PostDetail id={postId} user={user} />
    </div>
  );
}
