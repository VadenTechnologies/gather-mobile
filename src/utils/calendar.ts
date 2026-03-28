/**
 * Calendar Utilities
 * Add events to device calendar using ICS file download
 *
 * Note: Uses ICS file download which works universally across all platforms.
 * On mobile, the ICS file will open in the device's calendar app.
 */

interface CalendarEvent {
  title: string;
  description?: string;
  location?: string;
  startDate: Date;
  endDate?: Date;
}

/**
 * Generate ICS file content for a calendar event
 */
function generateICS(event: CalendarEvent): string {
  const formatDate = (date: Date): string => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const escapeText = (text: string): string => {
    return text
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  };

  // Default end date to 1 hour after start if not provided
  const endDate = event.endDate || new Date(event.startDate.getTime() + 60 * 60 * 1000);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gather App//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${Date.now()}-${Math.random().toString(36).substr(2, 9)}@gather.app`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${formatDate(event.startDate)}`,
    `DTEND:${formatDate(endDate)}`,
    `SUMMARY:${escapeText(event.title)}`,
  ];

  if (event.description) {
    lines.push(`DESCRIPTION:${escapeText(event.description)}`);
  }

  if (event.location) {
    lines.push(`LOCATION:${escapeText(event.location)}`);
  }

  lines.push('END:VEVENT', 'END:VCALENDAR');

  return lines.join('\r\n');
}

/**
 * Add an event to the device calendar
 * Uses ICS file download which works on all platforms
 */
export async function addToCalendar(event: CalendarEvent): Promise<void> {
  const icsContent = generateICS(event);
  const filename = `${event.title.replace(/[^a-z0-9]/gi, '_')}.ics`;

  // Download ICS file - works on web and mobile
  // On mobile, the ICS file will open in the device's calendar app
  downloadICSFile(icsContent, filename);
}

/**
 * Download ICS file in browser
 */
function downloadICSFile(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up the URL object
  setTimeout(() => URL.revokeObjectURL(url), 100);
}

/**
 * Create calendar event from group event data
 */
export function createCalendarEventFromGroupEvent(event: {
  title: string;
  description?: string;
  location?: string;
  eventDate: string | Date;
  eventTime?: string;
}): CalendarEvent {
  const startDate = new Date(event.eventDate);
  
  // Parse time if provided (format: "HH:mm" or "h:mm a")
  if (event.eventTime) {
    const [hours, minutes] = event.eventTime.split(':').map(Number);
    if (!isNaN(hours) && !isNaN(minutes)) {
      startDate.setHours(hours, minutes, 0, 0);
    }
  }

  // Default end date to 1.5 hours after start
  const endDate = new Date(startDate.getTime() + 90 * 60 * 1000);

  return {
    title: event.title,
    description: event.description,
    location: event.location,
    startDate,
    endDate,
  };
}

