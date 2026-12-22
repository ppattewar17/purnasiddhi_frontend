/**
 * Utility to auto-fill user contact details in service forms
 * Usage: Import and call autoFillUserData(user, setFormData) in useEffect
 */

interface User {
  fullName: string;
  email: string;
  phoneNumber: string;
}

/**
 * Auto-fills user data into form state
 * @param user - Current authenticated user
 * @param setFormData - setState function for form data
 */
export const autoFillUserData = <T extends Record<string, any>>(
  user: User | null,
  setFormData: React.Dispatch<React.SetStateAction<T>>
) => {
  if (user) {
    setFormData((prev) => ({
      ...prev,
      fullName: user.fullName || prev.fullName,
      phoneNumber: user.phoneNumber || prev.phoneNumber,
      email: user.email || prev.email
    }));
  }
};

/**
 * Returns initial form data with user info pre-filled
 * @param user - Current authenticated user
 * @param additionalFields - Additional form fields with default values
 */
export const getInitialFormData = <T extends Record<string, any>>(
  user: User | null,
  additionalFields: Omit<T, 'fullName' | 'email' | 'phoneNumber'>
): T => {
  return {
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    email: user?.email || '',
    ...additionalFields
  } as unknown as T;
};

/**
 * Props for read-only auto-filled input fields
 * @param isAuthenticated - Whether user is logged in
 * @param hasUser - Whether user object exists
 */
export const getAutoFillInputProps = (isAuthenticated: boolean, hasUser: boolean) => {
  return {
    readOnly: isAuthenticated && hasUser,
    style: isAuthenticated && hasUser 
      ? { backgroundColor: '#f3f4f6', cursor: 'not-allowed' } 
      : {}
  };
};
