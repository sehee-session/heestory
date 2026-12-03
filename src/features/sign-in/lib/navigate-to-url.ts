// 앱 밖 주소(OAuth 등)로 페이지를 옮긴다.
// 테스트 환경(vmThreads)에서는 window.location을 바꿔 끼울 수 없어서,
// location을 인자로 받아 테스트에서는 가짜 location을 넘긴다.
export const navigateToUrl = (
  url: string,
  location: Pick<Location, 'assign'> = window.location,
) => {
  location.assign(url);
};
