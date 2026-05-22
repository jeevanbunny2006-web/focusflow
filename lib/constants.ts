/**
 * 🏷️ APP IDENTITY — Change these values to rebrand the app.
 *
 * These are referenced across landing, auth, onboarding, and profile screens.
 * Update them once here and they propagate everywhere.
 *
 * Steps to rebrand:
 *   1. Change APP_NAME, APP_TAGLINE, and APP_DESCRIPTION below
 *   2. Update app.json → expo.name and expo.slug
 *   3. Change ACCENT in lib/theme.ts for color rebrand
 */

/** Display name shown in headers, onboarding, and the landing page. */
export const APP_NAME = 'FocusFlow'

/** URL scheme matching expo.scheme in app.json — used for OAuth deep link callbacks. */
export const APP_SCHEME = 'focusflow'

/** Support email shown on the Support screen. */
export const APP_SUPPORT_EMAIL = 'support@focusflow.app'

/** Documentation URL shown on the Support screen. */
export const APP_DOCS_URL = 'https://focusflow.app/docs'

/** One-liner shown on the landing page below the app name. */
export const APP_TAGLINE = 'Flow into focus. Own your time.'

/** Short description used in marketing / onboarding contexts. */
export const APP_DESCRIPTION = 'Take control of your screen time, block distracting apps, and earn rewards for staying focused. FocusFlow helps you build powerful digital habits — one session at a time.'
