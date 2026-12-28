import { useBeforeUnload, useBlocker } from 'react-router';
import { Confirm } from '@sehee-design/react';

type LeaveConfirmProps = {
  when: () => boolean;
};

export const LeaveConfirm = ({ when }: LeaveConfirmProps) => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname && when(),
  );

  useBeforeUnload((event) => {
    if (when()) event.preventDefault();
  });

  return (
    <Confirm
      open={blocker.state === 'blocked'}
      onOpenChange={(open) => {
        if (!open) blocker.reset?.();
      }}
      title="저장하지 않은 내용"
      description="지금 나가면 변경한 내용이 사라져요."
      cancelText="계속 쓰기"
      confirmText="나가기"
      confirmVariant="danger"
      onConfirm={() => blocker.proceed?.()}
    />
  );
};
