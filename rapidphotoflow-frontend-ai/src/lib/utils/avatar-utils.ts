export function generateAvatarInitials(
  firstName: string,
  lastName: string,
): string {
  if (!firstName && !lastName) {
    return "?";
  }

  const firstInitial = firstName ? firstName.charAt(0).toUpperCase() : "";
  const lastInitial = lastName ? lastName.charAt(0).toUpperCase() : "";

  if (firstInitial && lastInitial) {
    return `${firstInitial}${lastInitial}`;
  }

  return firstInitial || lastInitial || "?";
}
