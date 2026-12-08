import { NotificationCenter } from "@/components/notifications/notification-center";
import { loadOrNull } from "@/lib/data/errors";
import { getMyNotifications } from "@/lib/data/notifications";

// The bell (and the popup) for signed-in people. Renders nothing for visitors
// or while the database isn't set up.
export async function NotificationsArea() {
  const data = await loadOrNull(getMyNotifications);
  if (!data) return null;
  return <NotificationCenter items={data.items} unreadCount={data.unreadCount} />;
}
