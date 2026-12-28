import { Input, VisuallyHidden, VStack, Field } from '@sehee-design/react';
import type React from 'react';
import { USER_INTRO_MAX_LENGTH } from '~/entities/user';
import type { UserIntroFormApi } from '../model/user-intro-form';

export const EditUserIntroForm = ({
  form,
  ...props
}: {
  form: UserIntroFormApi;
} & React.FormHTMLAttributes<HTMLFormElement>) => {
  return (
    <VStack as="form" {...props}>
      <form.Field name="intro">
        {(field) => (
          <Field.Root>
            <VisuallyHidden>
              <Field.Label>자기소개</Field.Label>
            </VisuallyHidden>
            <Field.Control>
              <Input
                variant="underline"
                placeholder="자기소개를 입력해 주세요"
                name={field.name}
                maxLength={USER_INTRO_MAX_LENGTH}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
            </Field.Control>
          </Field.Root>
        )}
      </form.Field>
    </VStack>
  );
};
