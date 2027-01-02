export default function ErrorMessage({ message }) {
  return message ? (
    <div className="api-error" role="alert">
      <strong>Stories are temporarily unavailable</strong>
      <span>{message}</span>
    </div>
  ) : null;
}
