import * as m from "motion/react-m";
import { useState } from "react";
import type { User } from "@/shared/api/session";
import { SPRING_TACTILE } from "@/shared/lib/motion";
import { Button } from "@/shared/ui/button";
import { timelinePath } from "./model";
import { PageRows } from "./post-rows";
import { usePostPages } from "./requests";
import { Icon } from "./ui";

function TimelineRows({
  endpoint,
  user,
  replies,
}: {
  endpoint: string;
  user: User | null;
  replies: boolean;
}) {
  const pages = usePostPages(endpoint, Boolean(user));
  return (
    <PageRows
      pages={pages}
      user={user}
      empty={replies ? "Chưa có lời trả lời để hiển thị" : "Chưa có bài viết để hiển thị"}
    />
  );
}

export function UserTimeline({
  username,
  user,
  revision = 0,
}: {
  username: string;
  user: User | null;
  revision?: number;
}) {
  const [tab, setTab] = useState<{ username: string; replies: boolean }>();
  const replies = tab?.username === username && tab.replies;
  const endpoint = timelinePath(username, replies);
  return (
    <section className="social-slice social-embedded" aria-label={`Bài viết của @${username}`}>
      {/* biome-ignore lint/a11y/useSemanticElements: This group contains filter buttons rather than form fields. */}
      <div className="social-filters" role="group" aria-label="Loại bài viết">
        <Button
          type="button"
          aria-pressed={!replies}
          onClick={() => setTab({ username, replies: false })}
        >
          {!replies && (
            <m.span
              layoutId={`profile-tab-pill-${username}`}
              className="social-tab-pill"
              aria-hidden="true"
              transition={SPRING_TACTILE}
            />
          )}
          <Icon name="post" active={!replies} />
          <span>Bài viết</span>
        </Button>
        <Button
          type="button"
          aria-pressed={Boolean(replies)}
          onClick={() => setTab({ username, replies: true })}
        >
          {replies && (
            <m.span
              layoutId={`profile-tab-pill-${username}`}
              className="social-tab-pill"
              aria-hidden="true"
              transition={SPRING_TACTILE}
            />
          )}
          <Icon name="reply" active={Boolean(replies)} />
          <span>Trả lời</span>
        </Button>
      </div>
      <TimelineRows
        key={`${endpoint}\n${user?.id ?? ""}\n${revision}`}
        endpoint={endpoint}
        user={user}
        replies={Boolean(replies)}
      />
    </section>
  );
}
