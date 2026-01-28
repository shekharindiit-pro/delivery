import { useState, useCallback } from "react";
import * as Yup from "yup";

/**
 * Custom hook for form validation using Yup
 * Provides validation state management and validation functions
 */
export interface UseFormValidationReturn<T> {
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  validateField: (fieldName: string, value: unknown, schema: Yup.Schema) => Promise<boolean>;
  validateForm: (values: T, schema: Yup.ObjectSchema<T>) => Promise<boolean>;
  clearError: (fieldName: string) => void;
  clearAllErrors: () => void;
}

export function useFormValidation<T extends Record<string, unknown>>(): UseFormValidationReturn<T> {
  const [errors, setErrors] = useState<Record<string, string>>({});

  /**
   * Validate a single field
   */
  const validateField = useCallback(
    async (fieldName: string, value: unknown, schema: Yup.Schema): Promise<boolean> => {
      try {
        await schema.validate(value, { abortEarly: true });
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[fieldName];
          return newErrors;
        });
        return true;
      } catch (error) {
        if (error instanceof Yup.ValidationError) {
          setErrors((prev) => ({
            ...prev,
            [fieldName]: error.message,
          }));
        }
        return false;
      }
    },
    []
  );

  /**
   * Validate entire form
   */
  const validateForm = useCallback(
    async (values: T, schema: Yup.ObjectSchema<T>): Promise<boolean> => {
      try {
        await schema.validate(values, { abortEarly: false });
        setErrors({});
        return true;
      } catch (error) {
        if (error instanceof Yup.ValidationError) {
          const validationErrors: Record<string, string> = {};
          error.inner.forEach((err) => {
            if (err.path) {
              validationErrors[err.path] = err.message;
            }
          });
          setErrors(validationErrors);
        }
        return false;
      }
    },
    []
  );

  /**
   * Clear error for a specific field
   */
  const clearError = useCallback((fieldName: string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  /**
   * Clear all errors
   */
  const clearAllErrors = useCallback(() => {
    setErrors({});
  }, []);

  return {
    errors,
    setErrors,
    validateField,
    validateForm,
    clearError,
    clearAllErrors,
  };
}

