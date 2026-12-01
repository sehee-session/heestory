import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from './card';
import * as cardStyles from './card.css';

describe('Card', () => {
  it('기본 클래스와 전달받은 className, 속성을 함께 쓴다', () => {
    render(
      <Card className="extra" data-testid="card">
        body
      </Card>,
    );

    const card = screen.getByTestId('card');
    expect(card).toHaveClass(cardStyles.card, 'extra');
    expect(card).toHaveTextContent('body');
  });
});
