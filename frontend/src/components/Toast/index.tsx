import "./Toast.css";

// A short announcement at the top of the screen; the page decides when it shows.
export default function Toast({ message }: { message: string | null }) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {message && (
        <p className="toast" key={message}>
          {message}
        </p>
      )}
    </div>
  );
}
