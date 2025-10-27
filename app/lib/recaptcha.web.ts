// We import from 'firebase/auth/web-extension' to specifically get the web types
// and bypass the 'paths' alias in tsconfig.json which points to React Native types.
import { RecaptchaVerifier, Auth, signInWithPhoneNumber } from "firebase/auth/web-extension";

/**
 * This function is web-only and will not be bundled on native.
 * It creates a reCAPTCHA verifier and initiates the phone sign-in process.
 */
export const signInWithPhoneNumberAndRecaptcha = (
  phoneNumber: string,
  auth: Auth
) => {
  // In a web environment, we need to create a RecaptchaVerifier.
  // The 'recaptcha-container' div in the login/signup screens will be used for this.
  const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    size: 'invisible',
  });
  
  return signInWithPhoneNumber(auth, phoneNumber, verifier);
};