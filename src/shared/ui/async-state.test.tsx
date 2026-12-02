import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AsyncState } from './async-state';

describe('AsyncState', () => {
  it('pending이면 Spinner를 보여준다', () => {
    render(
      <AsyncState isPending isError={false}>
        content
      </AsyncState>,
    );

    expect(
      screen.getByRole('status', { name: '불러오는 중' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('error이면 error 노드를 보여준다', () => {
    render(
      <AsyncState isPending={false} isError error={<p>failed</p>}>
        content
      </AsyncState>,
    );

    expect(screen.getByText('failed')).toBeInTheDocument();
    expect(screen.queryByText('content')).not.toBeInTheDocument();
  });

  it('error 노드가 없으면 아무것도 그리지 않는다', () => {
    const { container } = render(
      <AsyncState isPending={false} isError>
        content
      </AsyncState>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('empty이면 empty 노드를 보여준다', () => {
    render(
      <AsyncState isPending={false} isError={false} isEmpty empty="no data">
        content
      </AsyncState>,
    );

    expect(screen.getByText('no data')).toBeInTheDocument();
  });

  it('pending > error > empty 순서로 우선한다', () => {
    render(
      <AsyncState isPending isError isEmpty error="failed" empty="no data">
        content
      </AsyncState>,
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByText('failed')).not.toBeInTheDocument();
  });

  it('정상 상태면 children을 보여준다', () => {
    render(
      <AsyncState isPending={false} isError={false} isEmpty={false}>
        content
      </AsyncState>,
    );

    expect(screen.getByText('content')).toBeInTheDocument();
  });
});
