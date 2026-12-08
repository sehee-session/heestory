import { describe, expect, it } from 'vitest';

import { isUuid } from './is-uuid';

describe('isUuid', () => {
  it.each([
    ['소문자', '1ff717e8-0cf3-4463-b69f-4fcba8c801d6'],
    ['대문자', '1FF717E8-0CF3-4463-B69F-4FCBA8C801D6'],
    ['모든 자리가 0인 값', '00000000-0000-0000-0000-000000000000'],
    ['버전 자리가 0인 값', '1ff717e8-0cf3-0463-b69f-4fcba8c801d6'],
  ])('%s UUID는 통과한다', (_, value) => {
    expect(isUuid(value)).toBe(true);
  });

  it.each([
    ['빈 값', ''],
    ['UUID가 아닌 글자', 'abc'],
    ['하이픈이 없는 값', '1ff717e80cf34463b69f4fcba8c801d6'],
    ['한 자리 모자란 값', '1ff717e8-0cf3-4463-b69f-4fcba8c801d'],
    ['한 자리 많은 값', '1ff717e8-0cf3-4463-b69f-4fcba8c801d66'],
    ['16진수가 아닌 글자', 'gff717e8-0cf3-4463-b69f-4fcba8c801d6'],
    ['앞뒤 공백', ' 1ff717e8-0cf3-4463-b69f-4fcba8c801d6 '],
  ])('%s은 막는다', (_, value) => {
    expect(isUuid(value)).toBe(false);
  });
});
