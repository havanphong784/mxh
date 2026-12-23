import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/shared/api/client";
import type { User } from "@/shared/api/session";
import { playSound } from "@/shared/lib/feedback";
import type { Attachment } from "./attachment-list";
import { ComposerForm, PublishedPostNotice } from "./composer-form";
import type {
  CreateRequest,
  MediaPayload,
  Placement,
  Post,
  UploadSignature,
  Visibility,
} from "./model";
import {
  classifyMedia,
  composePayload,
  createRequest,
  isActive,
  MAX_MEDIA,
  mediaPayload,
  moveMediaItem,
  postPath,
  signedUpload,
} from "./model";
import { errorLabel, useQuery } from "./requests";

type ComposerContext = ReturnType<typeof useQuery<Post>>;

function placementDraftName(placement: Placement) {
  if (placement.parentId) return `reply:${placement.parentId}`;
  if (placement.quotedPostId) return `quote:${placement.quotedPostId}`;
  return "new";
}

function composerPrompt(placement: Placement) {
  if (placement.parentId) return { title: "Đăng trả lời", placeholder: "Viết lời trả lời…" };
  if (placement.quotedPostId)
    return { title: "Đăng trích dẫn", placeholder: "Thêm lời bình của bạn…" };
  return { title: "Đăng bài", placeholder: "Bạn đang nghĩ gì?" };
}

function blocksComposer(
  inline: boolean,
  targetId: string | undefined,
  placement: Placement,
  context: ComposerContext,
) {
  return (
    !inline &&
    Boolean(targetId) &&
    (!isActive(context.data) ||
      (Boolean(placement.quotedPostId) && context.data.visibility !== "PUBLIC"))
  );
}

async function uploadAttachments(
  attachments: Attachment[],
  uploads: Map<number, MediaPayload>,
  signal: AbortSignal,
  setProgress: (value: string) => void,
): Promise<MediaPayload[]> {
  const results: MediaPayload[] = new Array(attachments.length);
  let cursor = 0;
  let completed = 0;
  let failure: unknown;
  const worker = async () => {
    while (!failure && cursor < attachments.length) {
      const order = cursor++;
      const item = attachments[order];
      let uploaded = uploads.get(item.id);
      if (!uploaded) {
        try {
          setProgress("Đang tải tệp đính kèm…");
          const signature = await api<UploadSignature>(
            `/media/upload-signature?folder=posts&mediaType=${item.kind}`,
            { auth: true, signal },
          );
          const transfer = signedUpload(item.file, signature);
          const response = await fetch(transfer.url, {
            method: "POST",
            body: transfer.body,
            signal,
          });
          if (!response.ok)
            throw new Error(`Không tải được “${item.file.name}”. Vui lòng thử lại.`);
          uploaded = mediaPayload(await response.json(), item.kind, order);
          uploads.set(item.id, uploaded);
        } catch (error) {
          failure ??= error;
          return;
        }
      }
      results[order] = { ...uploaded, order };
      completed++;
      setProgress(`Đã tải ${completed}/${attachments.length} tệp…`);
    }
  };
  await Promise.all(Array.from({ length: Math.min(3, attachments.length) }, worker));
  if (failure) throw failure;
  return results;
}

export function Composer({
  user,
  placement = {},
  inline = false,
  onCreated,
}: {
  user: User;
  placement?: Placement;
  inline?: boolean;
  onCreated?: (post: Post) => void;
}) {
  const draftKey = `mxh:draft:post:${user.id}:${placementDraftName(placement)}`;
  const [text, setText] = useState(() => {
    try {
      return sessionStorage.getItem(draftKey) ?? "";
    } catch {
      return "";
    }
  });
  const [visibility, setVisibility] = useState<Visibility>("PUBLIC");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState("");
  const [published, setPublished] = useState<Post>();
  const request = useRef<AbortController | null>(null);
  const uploads = useRef(new Map<number, MediaPayload>());
  const intent = useRef<CreateRequest | null>(null);
  const serial = useRef(0);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const targetId = placement.parentId ?? placement.quotedPostId;
  const context = useQuery<Post>(!inline && targetId ? postPath(targetId) : undefined, true);
  const contextBlocked = blocksComposer(inline, targetId, placement, context);
  const { title, placeholder } = composerPrompt(placement);
  const length = Array.from(text).length;
  useEffect(() => {
    try {
      if (text) sessionStorage.setItem(draftKey, text);
      else sessionStorage.removeItem(draftKey);
    } catch {
      // Draft persistence is best effort when browser storage is unavailable.
    }
  }, [draftKey, text]);
  useEffect(() => () => request.current?.abort(), []);

  function pick(files: FileList | null) {
    if (!files?.length) return;
    const selected: Attachment[] = [];
    const errors: string[] = [];
    for (const file of Array.from(files)) {
      if (attachments.length + selected.length >= MAX_MEDIA) {
        errors.push(`Chỉ được đính kèm tối đa ${MAX_MEDIA} tệp.`);
        break;
      }
      try {
        selected.push({
          file,
          kind: classifyMedia(file),
          id: serial.current++,
        });
      } catch (error) {
        errors.push(errorLabel(error, "Không thể thêm tệp này."));
      }
    }
    setAttachments((current) => [...current, ...selected]);
    setNotice(errors.join(" "));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || contextBlocked) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setNotice("");
    setPublished(undefined);
    try {
      const staged = await uploadAttachments(attachments, uploads.current, signal, setProgress);
      const body = composePayload(text, visibility, staged, placement);
      const current = createRequest(body, intent.current);
      intent.current = current;
      setProgress("Đang đăng…");
      const post = await api<Post>("/posts", {
        method: "POST",
        body,
        auth: true,
        signal,
        idempotencyKey: current.key,
      });
      if (signal.aborted) return;
      setPublished(post);
      setText("");
      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // Ignore unavailable storage after a successful post.
      }
      setAttachments([]);
      setVisibility("PUBLIC");
      uploads.current.clear();
      intent.current = null;
      playSound(placement.parentId ? "comment" : "post");
      onCreated?.(post);
    } catch (error) {
      if (!signal.aborted)
        setNotice(errorLabel(error, "Không đăng được bài. Bản nháp vẫn được giữ, hãy thử lại."));
    } finally {
      if (request.current === controller) request.current = null;
      if (!signal.aborted) setProgress("");
    }
  }

  if (published && !inline)
    return (
      <PublishedPostNotice
        post={published}
        placement={placement}
        onContinue={() => setPublished(undefined)}
      />
    );

  function removeAttachment(id: number) {
    uploads.current.delete(id);
    setAttachments((current) => current.filter((item) => item.id !== id));
    setNotice("");
  }

  function reorderAttachments(fromId: number, toId: number) {
    setAttachments((current) => {
      const fromIndex = current.findIndex((item) => item.id === fromId);
      const toIndex = current.findIndex((item) => item.id === toId);
      return moveMediaItem(current, fromIndex, toIndex);
    });
  }

  return (
    <ComposerForm
      user={user}
      inline={inline}
      placement={placement}
      context={context}
      contextBlocked={contextBlocked}
      targetId={targetId}
      text={text}
      textArea={textArea}
      setText={setText}
      visibility={visibility}
      setVisibility={setVisibility}
      attachments={attachments}
      progress={progress}
      notice={notice}
      published={published}
      length={length}
      placeholder={placeholder}
      title={title}
      pick={pick}
      remove={removeAttachment}
      reorder={reorderAttachments}
      submit={(event) => void submit(event)}
    />
  );
}
