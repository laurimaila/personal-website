import { describe, expect, test } from 'vitest';
import { getExcerpt } from './excerpt';

describe('getExcerpt', () => {
  test('strips markdown and JSX', () => {
    const content = `## Heading

![alt](/a.png)
A **bold** _simulation_ ([found here](/sim)) using \`snake_case_name\`.

\`\`\`ts
const hidden = true;
\`\`\`

<div style={{ padding: '1rem' }}>
  - Inside a div
</div>`;
    expect(getExcerpt(content)).toBe(
      'A bold simulation (found here) using snake_case_name. Inside a div',
    );
  });

  test('cuts long text at a word boundary', () => {
    expect(getExcerpt('one two, three four', 12)).toBe('one two…');
    expect(getExcerpt('word '.repeat(100)).length).toBeLessThanOrEqual(160);
  });

  test('handles missing content', () => {
    expect(getExcerpt(null)).toBe('');
  });
});
