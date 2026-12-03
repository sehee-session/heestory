// 앱 밖 주소(OAuth 등)로 페이지를 옮긴다.
// 테스트 환경(vmThreads)에서는 window.location을 바꿔 끼울 수 없어서, 이 함수를 mock해서 확인한다.
export const navigateToUrl = (url: string) => {
  window.location.assign(url);
};
