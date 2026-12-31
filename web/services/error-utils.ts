/**
 * Converts raw network, HTTP, auth, or database errors into clear,
 * user-friendly messages safe to display in the UI.
 */
export function getFriendlyErrorMessage(cause: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const raw = cause instanceof Error ? cause.message : typeof cause === 'string' ? cause : '';
  const lower = raw.toLowerCase();

  if (
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('network request failed') ||
    lower.includes('aborterror') ||
    lower.includes('timeout')
  ) {
    return 'Unable to connect to the FamilyGrid server. Please check your internet connection or make sure the backend is running.';
  }

  if (lower.includes('401') || lower.includes('unauthorized') || lower.includes('expired')) {
    return 'Your session has expired or your sign-in details are incorrect. Please log in and try again.';
  }

  if (lower.includes('403') || lower.includes('forbidden')) {
    return 'You do not have permission to perform this action.';
  }

  if (lower.includes('409') || lower.includes('constraint') || lower.includes('already exists')) {
    return 'This record already exists or is linked to other items. Please check your details and try again.';
  }

  if (lower.includes('500') || lower.includes('internal server error')) {
    return 'The server encountered a problem while saving your changes. Please try again in a moment.';
  }

  if (raw.trim().length > 0 && raw.length < 180) {
    return raw.trim();
  }

  return fallback;
}
