export default function ErrorMessage({ message }) {
  return message ? <p className="text-red-600">{message}</p> : null;
}
