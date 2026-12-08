import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";
import { ThemeOptions } from "./theme";

const STORAGE_KEY = "mxh:appearance";
const backgrounds = [
  { id: "landscape", name: "Thung lũng", description: "Một khoảng bình yên" },
  { id: "pearl", name: "Pearl", description: "Nhẹ nhàng · Tươi sáng" },
  { id: "ember", name: "Ember", description: "Ấm áp · Trầm lắng" },
] as const;
type Background = (typeof backgrounds)[number]["id"] | "custom";
type Preference = {
  background: Background;
  motion: boolean;
  reduced: boolean;
  opacity: number;
  customVersion: number;
};
const defaults: Preference = {
  background: "landscape",
  motion: true,
  reduced: false,
  opacity: 64,
  customVersion: 0,
};
function readPreference(): Preference {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (!value || typeof value !== "object") return defaults;
    const input = value as Record<string, unknown>;
    return {
      background:
        backgrounds.some(({ id }) => id === input.background) || input.background === "custom"
          ? (input.background as Background)
          : defaults.background,
      motion: typeof input.motion === "boolean" ? input.motion : defaults.motion,
      reduced: typeof input.reduced === "boolean" ? input.reduced : defaults.reduced,
      opacity:
        typeof input.opacity === "number" && Number.isFinite(input.opacity)
          ? Math.min(90, Math.max(52, input.opacity))
          : defaults.opacity,
      customVersion: typeof input.customVersion === "number" ? input.customVersion : 0,
    };
  } catch {
    return defaults;
  }
}

// Keep personal media on this device; it never goes through the social upload API.
async function backgroundFile(file?: File): Promise<File | undefined> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("mxh-appearance", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("media");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("media", file ? "readwrite" : "readonly");
      const store = transaction.objectStore("media");
      const request = file ? store.put(file, "background") : store.get("background");
      transaction.oncomplete = () =>
        resolve(file ?? (request.result instanceof Blob ? (request.result as File) : undefined));
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

async function videoPoster(file: File): Promise<Blob> {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  let timeout: number | undefined;
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const fail = () => reject(new Error("Không đọc được khung hình của video."));
      timeout = window.setTimeout(fail, 15000);
      video.onloadeddata = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) return fail();
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => (blob ? resolve(blob) : fail()), "image/webp", 0.9);
      };
      video.onerror = fail;
      video.preload = "auto";
      video.muted = true;
      video.playsInline = true;
      video.src = url;
    });
  } finally {
    window.clearTimeout(timeout);
    video.onloadeddata = null;
    video.onerror = null;
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}

type AppearanceValue = {
  preference: Preference;
  update: (patch: Partial<Preference>) => void;
  upload: (file: File) => Promise<void>;
  custom: { url: string; poster: string; video: boolean; name: string } | null;
  systemReduced: boolean;
};
const AppearanceContext = createContext<AppearanceValue | null>(null);
function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("AppearanceProvider is missing");
  return context;
}

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(readPreference);
  const [custom, setCustom] = useState<AppearanceValue["custom"]>(null);
  const [systemReduced, setSystemReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setSystemReduced(media.matches);
    const storage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setPreference(readPreference());
    };
    media.addEventListener("change", change);
    window.addEventListener("storage", storage);
    return () => {
      media.removeEventListener("change", change);
      window.removeEventListener("storage", storage);
    };
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: Reload the saved file after replacement, including replacements in another tab.
  useEffect(() => {
    let active = true;
    let url = "";
    let poster = "";
    void backgroundFile()
      .then(async (file) => {
        if (!file) return;
        const video = file.type.startsWith("video/");
        const still = video ? await videoPoster(file) : file;
        if (!active) return;
        url = URL.createObjectURL(file);
        poster = video ? URL.createObjectURL(still) : url;
        setCustom({ url, poster, video, name: file.name || "Nền của bạn" });
      })
      .catch(() => {
        /* The built-in landscape remains available when device storage is unavailable. */
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
      if (poster && poster !== url) URL.revokeObjectURL(poster);
    };
  }, [preference.customVersion]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.background = preference.background;
    root.dataset.reducedMotion = String(preference.reduced || systemReduced);
    root.style.setProperty("--glass-opacity", String(preference.opacity / 100));
  }, [preference, systemReduced]);
  function update(patch: Partial<Preference>) {
    setPreference((previous) => {
      const next = { ...previous, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* Keep this visit usable without storage. */
      }
      return next;
    });
  }
  async function upload(file: File) {
    if (
      !/^(image[/](jpeg|png|webp|avif)|video[/](mp4|webm|quicktime))$/.test(file.type) ||
      !file.size
    )
      throw new Error("Chọn ảnh JPG, PNG, WebP, AVIF hoặc video MP4, WebM, MOV hợp lệ.");
    if (file.size > 80 * 1024 * 1024)
      throw new Error("Chọn tệp nhỏ hơn 80 MB để lưu trên thiết bị.");
    await backgroundFile(file);
    update({ background: "custom", customVersion: Date.now() });
  }
  return (
    <AppearanceContext.Provider value={{ preference, update, upload, custom, systemReduced }}>
      <AmbientBackground />
      {children}
    </AppearanceContext.Provider>
  );
}

function AmbientBackground() {
  const { preference, custom, systemReduced } = useAppearance();
  const ref = useRef<HTMLVideoElement>(null);
  const background = preference.background;
  const personal = background === "custom" && custom;
  const poster = personal
    ? personal.poster
    : `/backgrounds/${background === "custom" ? "landscape" : background}.webp`;
  const src = personal
    ? personal.video
      ? personal.url
      : undefined
    : background !== "landscape" && background !== "custom"
      ? `/backgrounds/${background}.mp4`
      : undefined;
  const playing = preference.motion && !preference.reduced && !systemReduced;
  const [failed, setFailed] = useState<string>();
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return;
    const sync = () => {
      if (playing && !document.hidden) void video.play().catch(() => {});
      else video.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      video.pause();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [src, playing]);
  return (
    <div
      className="ambient-background"
      aria-hidden="true"
      style={{ backgroundImage: `url("${poster}")` }}
    >
      {src && failed !== src && (
        <video
          key={src}
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload={playing ? "auto" : "metadata"}
          onError={() => setFailed(src)}
        />
      )}
    </div>
  );
}

export function BackgroundPicker({ compact = false }: { compact?: boolean }) {
  const { preference, update, custom } = useAppearance();
  return (
    <fieldset
      className={compact ? "background-options is-compact" : "background-options"}
      aria-label="Chọn hình nền"
    >
      {backgrounds.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-label={`Chọn nền ${item.name}`}
          aria-pressed={preference.background === item.id}
          className="background-option"
          onClick={() => update({ background: item.id })}
        >
          <img src={`/backgrounds/${item.id}.webp`} alt="" loading="lazy" />
          {!compact && (
            <>
              <strong>
                {item.name}
                {preference.background === item.id && <span aria-hidden="true"> ✓</span>}
              </strong>
              <small>{item.description}</small>
            </>
          )}
        </button>
      ))}
      {!compact && custom && (
        <button
          type="button"
          className="background-option custom-option"
          aria-label="Chọn nền của bạn"
          aria-pressed={preference.background === "custom"}
          onClick={() => update({ background: "custom" })}
        >
          {custom.video ? (
            <span className="custom-preview">
              <Icon name="image" />
            </span>
          ) : (
            <img src={custom.url} alt="" />
          )}
          <strong>Nền của bạn</strong>
          <small>{custom.name}</small>
        </button>
      )}
    </fieldset>
  );
}

export function AppearanceCard() {
  const { preference, custom, systemReduced } = useAppearance();
  const name = backgrounds.find(({ id }) => id === preference.background)?.name ?? "Nền của bạn";
  const video =
    preference.background === "pearl" ||
    preference.background === "ember" ||
    (preference.background === "custom" && custom?.video);
  return (
    <section className="side-block appearance-card" aria-label="Không gian của bạn">
      <h2>Không gian của bạn</h2>
      <BackgroundPicker compact />
      <p>
        {name} ·{" "}
        {video && preference.motion && !preference.reduced && !systemReduced
          ? "Nền động"
          : "Ảnh tĩnh"}
      </p>
      <a className="appearance-customize" href="/settings#appearance">
        Tùy chỉnh nền <Icon name="arrow" size={16} />
      </a>
    </section>
  );
}

export function AppearanceSettings() {
  const { preference, update, upload, systemReduced, custom } = useAppearance();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const animated =
    preference.background === "pearl" ||
    preference.background === "ember" ||
    (preference.background === "custom" && custom?.video);
  return (
    <section id="appearance" className="appearance-settings" aria-labelledby="appearance-title">
      <header>
        <h2 id="appearance-title">Chọn một sắc thái</h2>
        <p>Đổi khung cảnh, giữ nguyên những kết nối.</p>
      </header>
      <BackgroundPicker />
      <ThemeOptions />
      <label className="background-upload">
        <Icon name="plus" />
        <span>
          <strong>Chọn ảnh hoặc video của bạn</strong>
          <small>Một khung cảnh khiến bạn thấy dễ chịu. Tệp được lưu trên thiết bị này.</small>
        </span>
        <span className="button">{busy ? "Đang lưu…" : "Chọn tệp"}</span>
        <input
          className="sr-only"
          type="file"
          aria-label="Chọn ảnh hoặc video làm nền"
          accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime"
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (!file) return;
            setBusy(true);
            setError("");
            setStatus("");
            void upload(file)
              .then(() => setStatus("Đã lưu nền trên thiết bị này."))
              .catch(() =>
                setError(
                  "Không lưu được tệp. Chọn ảnh JPG/PNG/WebP/AVIF hoặc video MP4/WebM/MOV dưới 80 MB và kiểm tra dung lượng thiết bị.",
                ),
              )
              .finally(() => setBusy(false));
          }}
        />
      </label>
      {error && (
        <p className="notice is-error" role="alert">
          {error}
        </p>
      )}
      <p className="appearance-status" role="status">
        {status}
      </p>
      <div className="appearance-setting-row">
        <span>
          <strong>Chuyển động nền</strong>
          <small>
            {!animated
              ? "Nền ảnh tĩnh đang được sử dụng."
              : systemReduced
                ? "Đang giảm chuyển động theo cài đặt thiết bị."
                : "Chuyển động nhẹ nhàng cho không gian của bạn."}
          </small>
        </span>
        <button
          className="appearance-switch"
          type="button"
          role="switch"
          aria-label="Chuyển động nền"
          aria-checked={Boolean(animated && preference.motion)}
          disabled={!animated}
          onClick={() => update({ motion: !preference.motion })}
        >
          <span />
        </button>
      </div>
      <div className="appearance-setting-row">
        <span>
          <strong>Giảm chuyển động</strong>
          <small>Dùng một khung hình tĩnh để dễ tập trung.</small>
        </span>
        <button
          className="appearance-switch"
          type="button"
          role="switch"
          aria-label="Giảm chuyển động"
          aria-checked={preference.reduced}
          onClick={() => update({ reduced: !preference.reduced })}
        >
          <span />
        </button>
      </div>
      <label className="appearance-contrast">
        <span>
          Độ rõ của bề mặt kính <output>{preference.opacity}%</output>
        </span>
        <input
          type="range"
          aria-label="Độ rõ của bề mặt kính"
          min="52"
          max="90"
          value={preference.opacity}
          onChange={(event) => update({ opacity: Number(event.currentTarget.value) })}
        />
      </label>
    </section>
  );
}
