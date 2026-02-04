import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function formatPhone(phone: string) {
    // Remove non-digits
    const cleaned = phone.replace(/\D/g, '');

    // Check if it starts with 55 (Brazil) and has correct length
    if (cleaned.startsWith('55') && cleaned.length === 13) {
        return cleaned.replace(/^55(\d{2})(\d{5})(\d{4})$/, '+55 ($1) $2-$3');
    }
    if (cleaned.startsWith('55') && cleaned.length === 12) {
        return cleaned.replace(/^55(\d{2})(\d{4})(\d{4})$/, '+55 ($1) $2-$3');
    }

    return phone;
}

export function formatTime(isoString?: string) {
    if (!isoString) return '';
    try {
        return new Date(isoString).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
}
