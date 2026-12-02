import { useRef, useState } from 'react';
import { errorMessage } from '../api/client';

interface RequestErrorProps {
  message: string;
  onRetry: () => Promise<void> | void;
  retrying?: boolean;
}

export default function RequestError({ message, onRetry, retrying = false }: RequestErrorProps) {
  const [localRetrying, setLocalRetrying] = useState(false);
  const [retryFailure, setRetryFailure] = useState('');
  const retryInFlight = useRef(false);

  const retry = async () => {
    if (retryInFlight.current) return;
    retryInFlight.current = true;
    setLocalRetrying(true);
    setRetryFailure('');
    try {
      await onRetry();
    } catch (error) {
      setRetryFailure(errorMessage(error));
    } finally {
      retryInFlight.current = false;
      setLocalRetrying(false);
    }
  };

  return (
    <div className="request-error" role="alert">
      <span>{retryFailure || message}</span>
      <button type="button" onClick={() => void retry()} disabled={retrying || localRetrying}>
        {retrying || localRetrying ? 'Retrying…' : 'Retry'}
      </button>
    </div>
  );
}
