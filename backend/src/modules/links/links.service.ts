import { Injectable } from "@nestjs/common";
import { fetchPreview, type LinkPreview, webUrl } from "./link-preview.js";

@Injectable()
export class LinksService {
  private readonly cache = new Map<string, { preview: LinkPreview | null; expires: number }>();
  private readonly pending = new Map<string, Promise<LinkPreview | null>>();

  async preview(value: string): Promise<LinkPreview | null> {
    let key: string;
    try {
      key = webUrl(value).href;
    } catch {
      return null;
    }
    const cached = this.cache.get(key);
    if (cached && cached.expires > Date.now()) return cached.preview;
    const existing = this.pending.get(key);
    if (existing) return existing;
    if (this.pending.size >= 8) return null;
    const task = fetchPreview(key)
      .catch(() => null)
      .then((preview) => {
        if (this.cache.size >= 500) this.cache.delete(this.cache.keys().next().value as string);
        this.cache.set(key, { preview, expires: Date.now() + (preview ? 3_600_000 : 60_000) });
        return preview;
      })
      .finally(() => this.pending.delete(key));
    this.pending.set(key, task);
    return task;
  }
}
