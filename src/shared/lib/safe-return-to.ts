const hasControlCharacter = (value: string) =>
  [...value].some((char) => {
    const code = char.charCodeAt(0);

    return code < 32 || code === 127;
  });

// 로그인 후 돌아갈 주소(returnTo)가 같은 사이트 안의 경로일 때만 돌려준다.
// 외부 주소로 보내는 open redirect를 막기 위해 아래는 모두 null로 처리한다.
// - /로 시작하지 않는 값 (절대 URL, 상대 경로)
// - //로 시작하는 값 (프로토콜 상대 URL)
// - 역슬래시 포함 (브라우저가 /\ 를 //로 해석)
// - 제어 문자 포함 (URL 파싱 시 제거되어 다른 경로가 될 수 있음)
export const getSafeReturnTo = (value: string | null | undefined) => {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.includes('\\') ||
    hasControlCharacter(value)
  ) {
    return null;
  }

  return value;
};
