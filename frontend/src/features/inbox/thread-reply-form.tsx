import type { FormEvent } from "react";
import { Button } from "@/shared/ui/button";
import { Icon as SharedIcon } from "@/shared/ui/icons";
import { Input } from "@/shared/ui/input";
import { Textarea } from "@/shared/ui/textarea";
import { LinkPreview } from "../links/preview";
import { MessageAttachmentPreview } from "./message-media";
import type { useMessageMedia } from "./use-message-media";
import type { useTyping } from "./use-typing";

type MessageAttachments = ReturnType<typeof useMessageMedia>;

export function ThreadReplyForm({
  draft,
  setDraft,
  typing,
  attachments,
  sending,
  sendFailed,
  sendError,
  submit,
  onDraftChange,
}: {
  draft: string;
  setDraft: (value: string) => void;
  typing: ReturnType<typeof useTyping>;
  attachments: MessageAttachments;
  sending: boolean;
  sendFailed: boolean;
  sendError: string;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  onDraftChange: () => void;
}) {
  const canSend =
    !sending && !attachments.busy && (Boolean(draft.trim()) || attachments.items.length > 0);
  const pickerDisabled = sending || attachments.busy || attachments.items.length >= 5;
  return (
    <form className="mx-inbox-form mx-inbox-reply" onSubmit={submit}>
      <div className="mx-message-attachments">
        {attachments.items.map((item, index) => (
          <div key={item.id} className={`msg-att-chip is-${item.state}`}>
            <MessageAttachmentPreview file={item.file} alt={`Ảnh chờ gửi ${index + 1}`} />
            <Button
              className="msg-att-remove"
              type="button"
              aria-label={`Bỏ ảnh ${index + 1}`}
              disabled={sending}
              onClick={() => attachments.remove(item.id)}
            >
              <SharedIcon name="close" size={16} />
            </Button>
            {item.state === "uploading" && (
              <progress
                className="msg-att-progress"
                max={100}
                value={item.progress}
                aria-label={`Đang tải ảnh ${index + 1}`}
              />
            )}
            {item.state === "ready" && <span className="msg-att-ready">Đã tải lên</span>}
            {item.state === "error" && (
              <Button
                className="msg-att-retry"
                type="button"
                disabled={sending || attachments.busy}
                onClick={() => void attachments.retry(item.id)}
              >
                Thử lại ảnh {index + 1}
              </Button>
            )}
          </div>
        ))}
      </div>

      {attachments.error && (
        <p role="alert" className="mx-inbox-error">
          {attachments.error}
        </p>
      )}

      <LinkPreview text={draft} />

      <div className="msg-composer-dock">
        <label
          className={`mx-message-picker msg-picker-btn${pickerDisabled ? " is-disabled" : ""}`}
          htmlFor="mx-message-attachments"
          title="Thêm ảnh (tối đa 5 ảnh)"
        >
          <SharedIcon name="image" size={19} />
          <span className="sr-only">Thêm ảnh</span>
          {attachments.items.length > 0 && (
            <span className="msg-picker-count" aria-hidden="true">
              {attachments.items.length}
            </span>
          )}
          <Input
            id="mx-message-attachments"
            aria-label="Thêm ảnh"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            disabled={pickerDisabled}
            onChange={(event) => {
              attachments.add(Array.from(event.target.files ?? []));
              event.target.value = "";
            }}
          />
        </label>

        <label className="sr-only" htmlFor="mx-inbox-draft">
          Tin nhắn
        </label>
        <Textarea
          id="mx-inbox-draft"
          className="msg-draft-input"
          placeholder="Viết tin nhắn…"
          rows={1}
          maxLength={2000}
          value={draft}
          readOnly={sending}
          onChange={(event) => {
            setDraft(event.target.value);
            typing.changed(event.target.value);
            onDraftChange();
          }}
        />

        <Button
          type="submit"
          className="button button-primary msg-send-btn"
          aria-label={sending ? "Đang gửi…" : "Gửi"}
          disabled={!canSend}
        >
          <SharedIcon name="send" size={17} />
          <span>{sending ? "Đang gửi…" : "Gửi"}</span>
        </Button>
      </div>

      {sendFailed && (
        <p className="mx-inbox-error" role="alert">
          Không thể gửi tin nhắn. {sendError && `${sendError} `}Nội dung và ảnh vẫn được giữ; hãy
          thử gửi lại.
        </p>
      )}
    </form>
  );
}
