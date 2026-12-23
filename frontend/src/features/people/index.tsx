import type { ReactNode } from "react";
import type { User } from "@/shared/api/session";
import { Button } from "@/shared/ui/button";
import { parsePeoplePath } from "./contracts";
import { Settings } from "./settings";
import "./people.css";
import { client } from "./client";
import { Connections, Directory } from "./directory";
import { ProfileView } from "./profile";

export function People({
  path,
  user,
  onUser,
}: {
  path: string;
  user: User | null;
  onUser: (user: User | null) => void;
}) {
  const route = parsePeoplePath(path);
  const viewer = user?.id ?? "guest";
  let page: ReactNode;
  if (!route)
    page = (
      <section className="people-panel people-state">
        <h1>Không tìm thấy trang</h1>
        <a href="/people">Tìm người dùng</a>
      </section>
    );
  else if (route.kind === "settings")
    page = user ? (
      <Settings key={viewer} client={client} user={user} onUser={onUser} />
    ) : (
      <section className="people-panel people-state">
        <h1>Cài đặt</h1>
        <p>Đăng nhập để quản lý hồ sơ và tài khoản.</p>
        <Button asChild className="button button-primary">
          <a href="/login?next=%2Fsettings">Đăng nhập</a>
        </Button>
      </section>
    );
  else if (route.kind === "directory")
    page = (
      <Directory key={JSON.stringify([route.query, viewer])} query={route.query} user={user} />
    );
  else if (route.kind === "profile")
    page = (
      <ProfileView
        key={JSON.stringify([route.username, viewer])}
        username={route.username}
        user={user}
      />
    );
  else
    page = (
      <Connections
        key={JSON.stringify([route.username, route.kind])}
        username={route.username}
        kind={route.kind}
      />
    );
  return <div className="people-area">{page}</div>;
}
