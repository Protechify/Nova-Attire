// The always-registered index route chooses a destination after access-state updates
// have committed. Login must not navigate into a navigator that is still mounting.
export function sessionDestination({ token, localSession, development, mustChangePassword, locationConfirmed }) {
  if (token) {
    if (mustChangePassword) return '/change-password';
    return locationConfirmed ? '/(main)/home' : '/location/pick';
  }
  if (development && localSession) return locationConfirmed ? '/(main)/home' : '/location/pick';
  return null;
}
