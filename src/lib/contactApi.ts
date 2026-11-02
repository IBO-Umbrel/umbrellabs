export interface ContactPayload {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ContactResult {
  success: boolean;
  message?: string;
  errors?: string[];
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validatePayload(payload: ContactPayload): string[] {
  const errors: string[] = [];

  if (!payload.name?.trim() || payload.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters.');
  }
  if (!emailRegex.test(payload.email?.trim() ?? '')) {
    errors.push('Please provide a valid email address.');
  }
  if (!payload.projectType?.trim()) {
    errors.push('Project type is required.');
  }
  if (!payload.message?.trim() || payload.message.trim().length < 10) {
    errors.push('Message must be at least 10 characters.');
  }
  if (payload.name.length > 100 || payload.email.length > 254 || payload.projectType.length > 120 || payload.message.length > 5000) {
    errors.push('Please keep your name under 100 characters, project type under 120, and message under 5,000.');
  }

  return errors;
}

export async function sendContact(payload: ContactPayload, signal?: AbortSignal): Promise<ContactResult> {
  const errors = validatePayload(payload);
  if (errors.length > 0) {
    return { success: false, errors };
  }

  // Submit to Netlify Forms via AJAX. Ensure a hidden form with the same
  // name="contact" exists in the built HTML so Netlify registers the form.
  const form = new URLSearchParams();
  form.append('form-name', 'contact');
  form.append('name', payload.name.trim());
  form.append('email', payload.email.trim());
  form.append('projectType', payload.projectType.trim());
  form.append('message', payload.message.trim());

  try {
    const res = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form.toString(),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return { success: false, errors: ['Your message could not be sent. Please try again or use email or Telegram.'] };
    }

    return { success: true, message: 'Thank you. Your message has been submitted.' };
  } catch {
    return { success: false, errors: ['The connection failed or timed out. Please try again, or contact us by email or Telegram.'] };
  }
}
