import { Auth, signInWithPhoneNumber } from "firebase/auth";

/**
 * This is the native-specific implementation for the reCAPTCHA verifier.
 * On native, we don't use a visible reCAPTCHA verifier. Firebase handles it.
 */
export const signInWithPhoneNumberAndRecaptcha = (
  phoneNumber: string,
  auth: Auth
) => {
  // On native, the reCAPTCHA verifier is null as Firebase handles verification.
  // The second argument to signInWithPhoneNumber is the verifier.
  return signInWithPhoneNumber(auth, phoneNumber, null as any);
};