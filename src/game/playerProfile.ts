import type { LinkedGoogleAccountRecord } from './rules';

export const PLAYER_NAME_MIN_LENGTH = 1;
export const PLAYER_NAME_MAX_LENGTH = 16;

// Disallow HTML/script injection delimiters & control chars in player names
const FORBIDDEN_PLAYER_NAME_CHARS = /[<>"'`\\/\u0000-\u001f\u007f]/g;

export interface PlayerNameValidationResult {
  valid: boolean;
  sanitized: string;
  error?: string;
}

export interface ServerGoogleProfileRecord {
  uid: string;
  email: string | null;
  googleDisplayName: string | null;
  registeredPlayerName: string | null;
  firstLoginAt: string;
  lastLoginAt: string;
  loginCount: number;
}

export function sanitizePlayerNameInput(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(FORBIDDEN_PLAYER_NAME_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, PLAYER_NAME_MAX_LENGTH);
}

export function validatePlayerName(raw: unknown): PlayerNameValidationResult {
  if (typeof raw !== 'string') {
    return {
      valid: false,
      sanitized: '',
      error: 'プレイヤー名を入力してください。',
    };
  }
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (trimmed.length < PLAYER_NAME_MIN_LENGTH) {
    return {
      valid: false,
      sanitized: '',
      error: 'プレイヤー名を1文字以上入力してください。',
    };
  }
  if (FORBIDDEN_PLAYER_NAME_CHARS.test(trimmed)) {
    return {
      valid: false,
      sanitized: sanitizePlayerNameInput(trimmed),
      error: '使用できない記号（< > " \' ` / \\）が含まれています。',
    };
  }
  if (trimmed.length > PLAYER_NAME_MAX_LENGTH) {
    return {
      valid: false,
      sanitized: trimmed.slice(0, PLAYER_NAME_MAX_LENGTH),
      error: `プレイヤー名は${PLAYER_NAME_MAX_LENGTH}文字以内で入力してください。`,
    };
  }
  return {
    valid: true,
    sanitized: trimmed,
  };
}

export function maskEmailForDisplay(email: string | null | undefined): string {
  if (!email || typeof email !== 'string') return '';
  const trimmed = email.trim();
  const atIdx = trimmed.indexOf('@');
  if (atIdx <= 0) return trimmed.slice(0, 32);
  const local = trimmed.slice(0, atIdx);
  const domain = trimmed.slice(atIdx + 1);
  const visiblePrefix = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2);
  return `${visiblePrefix}***@${domain}`;
}

export function buildLinkedGoogleAccountRecord(
  prev: LinkedGoogleAccountRecord | null | undefined,
  user: {
    uid: string;
    email?: string | null;
    displayName?: string | null;
  },
  serverProfile?: Partial<ServerGoogleProfileRecord> | null,
  nowIso: string = new Date().toISOString()
): LinkedGoogleAccountRecord {
  const sameUid = prev && prev.uid === user.uid;
  const linkedAt =
    serverProfile?.firstLoginAt ||
    (sameUid && prev.linkedAt ? prev.linkedAt : nowIso);
  const lastLoginAt = serverProfile?.lastLoginAt || nowIso;
  const loginCount =
    typeof serverProfile?.loginCount === 'number' && serverProfile.loginCount > 0
      ? Math.floor(serverProfile.loginCount)
      : sameUid
      ? Math.max(1, (prev.loginCount || 0) + 1)
      : 1;

  return {
    uid: user.uid.slice(0, 128),
    email:
      typeof user.email === 'string' && user.email.trim().length > 0
        ? user.email.trim().slice(0, 160)
        : sameUid
        ? prev.email
        : null,
    displayName:
      typeof user.displayName === 'string' && user.displayName.trim().length > 0
        ? user.displayName.trim().slice(0, 80)
        : sameUid
        ? prev.displayName
        : null,
    linkedAt,
    lastLoginAt,
    loginCount,
  };
}

export function suggestPlayerNameFromGoogle(
  displayName: string | null | undefined,
  email: string | null | undefined
): string {
  const fromDisplay = sanitizePlayerNameInput(displayName || '');
  if (fromDisplay.length >= PLAYER_NAME_MIN_LENGTH) {
    return fromDisplay;
  }
  if (typeof email === 'string' && email.includes('@')) {
    const local = email.split('@')[0];
    const fromEmail = sanitizePlayerNameInput(local);
    if (fromEmail.length >= PLAYER_NAME_MIN_LENGTH) {
      return fromEmail;
    }
  }
  return '';
}
