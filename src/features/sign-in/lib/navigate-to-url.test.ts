import { describe, expect, it, vi } from 'vitest';

import { navigateToUrl } from './navigate-to-url';

describe('navigateToUrl', () => {
  it('받은 주소로 location.assign을 부른다', () => {
    const location = { assign: vi.fn() };

    navigateToUrl('https://github.com/login/oauth', location);

    expect(location.assign).toHaveBeenCalledTimes(1);
    expect(location.assign).toHaveBeenCalledWith(
      'https://github.com/login/oauth',
    );
  });
});
