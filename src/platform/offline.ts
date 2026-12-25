/** 한 번 연 뒤에는 인터넷 없이도 열린다. 인터넷이 될 때는 늘 새 판을 연다. */
export function registerOffline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(
      (registration) => registration.active?.postMessage('refill'),
      () => {
        // 오프라인 기능이 없어도 앱은 그대로 돌아간다.
      },
    );
  });
}
