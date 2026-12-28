import { Typography } from '@sehee-design/react';
import { useForm } from '@tanstack/react-form';
import { render as rtlRender, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import {
  SERIES_TITLE_ERROR,
  type SeriesFormValues as Values,
} from '~/entities/series';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { SeriesForm } from './series-form';

const render = (ui: React.ReactElement) =>
  rtlRender(ui, { wrapper: createQueryWrapper().Wrapper });

const TestSeriesForm = ({
  defaultValues = { title: '', thumbnailUrl: null },
  onSubmit = vi.fn(),
  onCancel,
  pending,
}: {
  defaultValues?: Values;
  onSubmit?: (values: Values) => void;
  onCancel?: () => void;
  pending?: boolean;
}) => {
  const form = useForm({
    defaultValues,
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <SeriesForm
      form={form}
      submitLabel="추가"
      onCancel={onCancel}
      pending={pending}
    />
  );
};

const getTitle = () => screen.getByRole('textbox', { name: '시리즈 제목' });
const submit = () => screen.getByRole('button', { name: '추가' });

describe('SeriesForm', () => {
  it('기본값을 입력창에 채우고 표지 고르기를 보여준다', () => {
    render(
      <TestSeriesForm
        defaultValues={{ title: '회고록', thumbnailUrl: null }}
      />,
    );

    expect(getTitle()).toHaveValue('회고록');
    expect(
      screen.getByRole('button', { name: '표지 추가' }),
    ).toBeInTheDocument();
  });

  it('제목을 입력하고 제출하면 값을 넘긴다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TestSeriesForm onSubmit={onSubmit} />);

    await user.type(getTitle(), '회고록');
    await user.click(submit());

    expect(onSubmit).toHaveBeenCalledWith({
      title: '회고록',
      thumbnailUrl: null,
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    ['빈 제목', ''],
    ['공백만 있는 제목', '   '],
  ])('%s이면 안내를 보여주고 제출하지 않는다', async (_, title) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<TestSeriesForm onSubmit={onSubmit} />);

    if (title) await user.type(getTitle(), title);
    await user.click(submit());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      SERIES_TITLE_ERROR,
    );
    expect(getTitle()).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('100자를 넘는 제목이면 제출하지 않는다', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <TestSeriesForm
        defaultValues={{ title: '가'.repeat(101), thumbnailUrl: null }}
        onSubmit={onSubmit}
      />,
    );

    await user.click(submit());

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('입력창은 100자까지만 받는다', () => {
    render(<TestSeriesForm />);

    expect(getTitle()).toHaveAttribute('maxLength', '100');
  });

  it('onCancel이 있을 때만 [취소]를 보여주고 누르면 부른다', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const { unmount } = render(<TestSeriesForm />);

    expect(
      screen.queryByRole('button', { name: '취소' }),
    ).not.toBeInTheDocument();
    unmount();

    render(<TestSeriesForm onCancel={onCancel} />);
    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('pending이면 제출 버튼을 막는다', () => {
    const { unmount } = render(<TestSeriesForm />);
    expect(submit()).toBeEnabled();
    unmount();

    render(<TestSeriesForm pending />);
    expect(submit()).toBeDisabled();
  });

  it('폼 두 개를 같이 그려도 입력창 id가 겹치지 않고 라벨이 자기 입력창을 가리킨다', () => {
    render(
      <>
        <TestSeriesForm defaultValues={{ title: 'A', thumbnailUrl: null }} />
        <TestSeriesForm defaultValues={{ title: 'B', thumbnailUrl: null }} />
      </>,
    );

    const [first, second] = screen.getAllByRole('textbox', {
      name: '시리즈 제목',
    });

    expect(first.id).not.toBe(second.id);
    expect(first).toHaveValue('A');
    expect(second).toHaveValue('B');
  });
});

describe('작은 글자를 디자인 시스템 Typography로 그린다', () => {
  const typography = (props: React.ComponentProps<typeof Typography>) => {
    const view = rtlRender(<Typography {...props}>x</Typography>);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('작은 글자를 디자인 시스템 Typography로 그린다', async () => {
    const expected = typography({ as: 'p', variant: 'small', color: 'danger' });
    const user = userEvent.setup();
    render(<TestSeriesForm />);

    await user.click(submit());

    expect(await screen.findByRole('alert')).toHaveClass(...expected);
  });
});
