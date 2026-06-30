import { Alert } from "@/components/ui/alert";

export function StatusMessages({
  error,
  success,
  onDismissError,
  onDismissSuccess,
}: {
  error: string | null;
  success: string | null;
  onDismissError?: () => void;
  onDismissSuccess?: () => void;
}) {
  return (
    <>
      {error && (
        <Alert variant="error" className="mb-4" onDismiss={onDismissError}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert variant="success" className="mb-4" onDismiss={onDismissSuccess}>
          {success}
        </Alert>
      )}
    </>
  );
}
