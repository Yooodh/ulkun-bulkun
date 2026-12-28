export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 10;
export const NICKNAME_PLACEHOLDER = `한글, 영문 소문자, 숫자 (${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자)`;
export const NICKNAME_VALIDATION_MESSAGE = `닉네임은 한글, 영문 소문자, 숫자로 ${NICKNAME_MIN_LENGTH}~${NICKNAME_MAX_LENGTH}자 입력해 주세요.`;

const NICKNAME_PATTERN = new RegExp(
  `^[a-z0-9가-힣]{${NICKNAME_MIN_LENGTH},${NICKNAME_MAX_LENGTH}}$`,
);

export function normalizeNickname(nickname: string): string {
  return nickname.trim().toLowerCase();
}

export function isValidNickname(nickname: string): boolean {
  return NICKNAME_PATTERN.test(nickname);
}

export function validateNickname(nickname: string) {
  const normalizedNickname = normalizeNickname(nickname);

  return {
    normalizedNickname,
    errorMessage: isValidNickname(normalizedNickname)
      ? null
      : NICKNAME_VALIDATION_MESSAGE,
  };
}

export function resolveResetNickname(
  metadataNickname: string | null | undefined,
  currentNickname: string,
): string {
  const normalizedMetadataNickname = normalizeNickname(metadataNickname ?? '');

  return isValidNickname(normalizedMetadataNickname)
    ? normalizedMetadataNickname
    : currentNickname;
}
