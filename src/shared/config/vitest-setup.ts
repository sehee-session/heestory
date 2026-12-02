import '@testing-library/jest-dom/vitest';

import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// findBy*/waitFor 기본 대기 시간(1초)은 pre-commit처럼 CPU 부하가 큰 상황에서 모자라서 테스트가 간헐적으로 실패한다
configure({ asyncUtilTimeout: 3000 });

afterEach(() => {
  cleanup();
});
