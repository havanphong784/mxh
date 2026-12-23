import type { PostCounters } from "./post.types.js";
import type { PostsRepository } from "./posts.repository.js";
export async function reconcileCounters(postRepository: PostsRepository, targetPostId?: string) {
  const posts = await postRepository.listPostsForCounterReconciliation(targetPostId);
  let correctedCount = 0;
  const discrepancies: Array<{ postId: string; before: PostCounters; after: PostCounters }> = [];
  const countsByPostId = new Map<string, PostCounters>();
  for (let offset = 0; offset < posts.length; offset += 500) {
    const batch = posts.slice(offset, offset + 500);
    const batchCounts = await postRepository.countPostRelationsForPosts(
      batch.map((post) => post.id),
    );
    for (const [postId, counts] of batchCounts) countsByPostId.set(postId, counts);
  }

  for (const post of posts) {
    const counts = countsByPostId.get(post.id);
    if (!counts) throw new Error(`Missing relation counts for post ${post.id}`);
    const {
      likeCount: actualLikes,
      bookmarkCount: actualBookmarks,
      repostCount: actualReposts,
      quoteCount: actualQuotes,
      replyCount: actualReplies,
    } = counts;

    const hasDiscrepancy =
      post.likeCount !== actualLikes ||
      post.bookmarkCount !== actualBookmarks ||
      post.repostCount !== actualReposts ||
      post.quoteCount !== actualQuotes ||
      post.replyCount !== actualReplies;

    if (hasDiscrepancy) {
      correctedCount++;
      discrepancies.push({
        postId: post.id,
        before: {
          likeCount: post.likeCount,
          bookmarkCount: post.bookmarkCount,
          repostCount: post.repostCount,
          quoteCount: post.quoteCount,
          replyCount: post.replyCount,
        },
        after: {
          likeCount: actualLikes,
          bookmarkCount: actualBookmarks,
          repostCount: actualReposts,
          quoteCount: actualQuotes,
          replyCount: actualReplies,
        },
      });
    }
  }

  for (let offset = 0; offset < discrepancies.length; offset += 500) {
    await postRepository.updatePostCountersForPosts(
      discrepancies.slice(offset, offset + 500).map(({ postId, after }) => ({
        postId,
        ...after,
      })),
    );
  }

  return {
    totalScanned: posts.length,
    correctedCount,
    discrepancies,
  };
}
