// A full-width message for empty, loading and error states
export const Message = ({ title, text, retry, children }) => (
  <div className="message">
    {title && <h1>{title}</h1>}
    <p role={title ? undefined : "status"}>{text}</p>
    {retry && (
      <button type="button" className="btn primary" onClick={retry}>
        Try again
      </button>
    )}
    {children}
  </div>
);
