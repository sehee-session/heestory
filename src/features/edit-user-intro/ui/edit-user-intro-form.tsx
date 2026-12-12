import type React from 'react';
import { USER_INTRO_MAX_LENGTH } from '~/entities/user';
import { Input, VisuallyHidden } from '~/shared/ui';
import type { UserIntroFormApi } from '../model/user-intro-form';
import * as styles from './edit-user-intro-form.css';

export const EditUserIntroForm = ({
  form,
  ...props
}: {
  form: UserIntroFormApi;
} & React.FormHTMLAttributes<HTMLFormElement>) => {
  return (
    <form {...props} className={styles.form}>
      <form.Field name="intro">
        {(field) => (
          <label htmlFor={field.name}>
            <VisuallyHidden>자기소개</VisuallyHidden>
            <Input
              placeholder="자기소개를 입력해 주세요"
              id={field.name}
              name={field.name}
              maxLength={USER_INTRO_MAX_LENGTH}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
          </label>
        )}
      </form.Field>
    </form>
  );
};
