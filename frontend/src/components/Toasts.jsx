import { toasts } from "#/lib/toast.js";

export const Toasts = () => (
  <div className="toasts" role="status">
    {toasts.use().map(({ id, text, tone }) => (
      <p key={id} className={tone}>
        {text}
      </p>
    ))}
  </div>
);
