"use client";

import { useState } from "react";
import { getErrorMessage } from "@/lib/utils";

export function useApiAction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const execute = async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await fn();
      return result;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  };

  const executeWithMessage = async <T,>(
    fn: () => Promise<T>,
    successMessage: string,
  ): Promise<T | null> => {
    const result = await execute(fn);
    if (result !== null) setSuccess(successMessage);
    return result;
  };

  return { loading, error, success, setError, setSuccess, execute, executeWithMessage };
}
