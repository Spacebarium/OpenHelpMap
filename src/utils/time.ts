export function formatTime(timestamp: string): string {
    return new Date(timestamp).toLocaleTimeString("en-MY", {
        hour: "2-digit",
        minute: "2-digit",
    });
}

export function formatDateTime(timestamp: string): string {
    const date = new Date(timestamp);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();

    return isToday
        ? date.toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit" })
        : date.toLocaleDateString("en-MY", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
          });
}
