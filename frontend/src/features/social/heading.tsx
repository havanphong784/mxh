import { Icon } from "./ui";

export function Heading({ title, text, back }: { title: string; text?: string; back?: string }) {
  return (
    <header className="social-heading">
      <div>
        {back && (
          <a className="social-back" href={back}>
            <Icon name="back" /> Về trang chủ
          </a>
        )}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </header>
  );
}
