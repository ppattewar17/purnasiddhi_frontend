import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Custom hook to auto-fill user contact details in service forms
 * @returns Object containing user data, auth status, and auto-fill props
 */
export const useAutoFillUser = <T extends Record<string, any>>(
  setFormData: React.Dispatch<React.SetStateAction<T>>
) => {
  const { user, isAuthenticated } = useAuth();

  // Auto-fill form data when user is available
  useEffect(() => {
    if (user && isAuthenticated) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.fullName || prev.fullName,
        phoneNumber: user.phoneNumber || prev.phoneNumber,
        email: user.email || prev.email
      }));
    }
  }, [user, isAuthenticated, setFormData]);

  // Props for input fields (make them read-only if auto-filled)
  const inputProps = {
    readOnly: isAuthenticated && !!user,
    style: isAuthenticated && user 
      ? { backgroundColor: '#f3f4f6', cursor: 'not-allowed' } 
      : {}
  };

  return {
    user,
    isAuthenticated,
    inputProps,
    hasAutoFill: isAuthenticated && !!user
  };
};

/**
 * Get initial form data with user info pre-filled
 * @param user - User object from AuthContext
 * @param additionalFields - Other form fields
 */
export const getInitialFormDataWithUser = <T extends Record<string, any>>(
  user: { fullName?: string; email?: string; phoneNumber?: string } | null,
  additionalFields: any
): T => {
  return {
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    email: user?.email || '',
    ...additionalFields
  } as T;
};
