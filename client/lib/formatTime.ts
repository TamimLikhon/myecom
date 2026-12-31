interface FormatReadableDateTimeProps {
    providedDateTime: Date | string | number;
}

export function formatReadableDateTime({ providedDateTime }: FormatReadableDateTimeProps): string {
    const date = new Date(providedDateTime);

    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short', 
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    };

    return date.toLocaleString('en-US', options);
}