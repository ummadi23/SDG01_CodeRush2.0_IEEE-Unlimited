/**
 * Utility functions for shadcn/ui and general use
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with proper precedence
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date/time helpers
 */
export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return formatDate(d);
}

/**
 * Calculate time remaining for SLA
 */
export function formatSLARemaining(deadline: string | Date): {
  text: string;
  hours: number;
  status: 'safe' | 'warning' | 'danger' | 'breached';
} {
  const d = typeof deadline === 'string' ? new Date(deadline) : deadline;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffHours = diffMs / 3600000;

  if (diffHours < 0) {
    const breachedHours = Math.abs(Math.floor(diffHours));
    return {
      text: `Breached ${breachedHours}h ago`,
      hours: diffHours,
      status: 'breached',
    };
  }

  if (diffHours < 4) {
    return {
      text: `${Math.floor(diffHours)}h ${Math.floor((diffMs % 3600000) / 60000)}m left`,
      hours: diffHours,
      status: 'danger',
    };
  }

  if (diffHours < 12) {
    return {
      text: `${Math.floor(diffHours)}h left`,
      hours: diffHours,
      status: 'warning',
    };
  }

  if (diffHours < 24) {
    return {
      text: `${Math.floor(diffHours)}h left`,
      hours: diffHours,
      status: 'safe',
    };
  }

  const days = Math.floor(diffHours / 24);
  return {
    text: `${days}d left`,
    hours: diffHours,
    status: 'safe',
  };
}

/**
 * Phone number formatting
 */
export function formatPhoneNumber(phone: string): string {
  // Format +919876543210 → +91 98765 43210
  if (phone.startsWith('+91')) {
    const digits = phone.slice(3);
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Get status color
 */
export function getStatusColor(
  status: string
): 'gray' | 'blue' | 'yellow' | 'green' | 'red' {
  const statusMap: Record<string, 'gray' | 'blue' | 'yellow' | 'green' | 'red'> = {
    submitted: 'gray',
    triaged: 'blue',
    assigned: 'blue',
    in_progress: 'yellow',
    resolved: 'green',
    closed: 'gray',
    escalated: 'red',
    rejected: 'red',
  };
  return statusMap[status] || 'gray';
}

/**
 * Get priority color
 */
export function getPriorityColor(
  priority: string
): 'gray' | 'blue' | 'yellow' | 'red' {
  const priorityMap: Record<string, 'gray' | 'blue' | 'yellow' | 'red'> = {
    low: 'gray',
    medium: 'blue',
    high: 'yellow',
    critical: 'red',
  };
  return priorityMap[priority] || 'gray';
}

/**
 * Calculate confidence color
 */
export function getConfidenceColor(confidence: number): 'green' | 'yellow' | 'red' {
  if (confidence >= 80) return 'green';
  if (confidence >= 55) return 'yellow';
  return 'red';
}

/**
 * Coarsen GPS coordinates for privacy (round to ~1km accuracy)
 */
export function coarsenLocation(lat: number, lng: number): { lat: number; lng: number } {
  return {
    lat: Math.round(lat * 100) / 100, // 2 decimal places ≈ 1.1km
    lng: Math.round(lng * 100) / 100,
  };
}

/**
 * Generate initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Validate phone number (Indian format)
 */
export function isValidPhone(phone: string): boolean {
  // +91 followed by 10 digits
  return /^\+91[0-9]{10}$/.test(phone);
}

/**
 * Validate email
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Sleep utility for async delays
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Generate random ID
 */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
}

/**
 * Download file from URL
 */
export function downloadFile(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Check if browser supports Web Speech API
 */
export function supportsSpeechRecognition(): boolean {
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
}

/**
 * Check if browser supports geolocation
 */
export function supportsGeolocation(): boolean {
  return 'geolocation' in navigator;
}

/**
 * Check if device is mobile
 */
export function isMobile(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

/**
 * Get device info string
 */
export function getDeviceInfo(): string {
  return `${navigator.userAgent.split(' ').slice(-2).join(' ')} | ${window.innerWidth}x${window.innerHeight}`;
}
