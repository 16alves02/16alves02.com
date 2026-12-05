import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// With `globals: false` in vitest.config.js, @testing-library/react's own
// automatic afterEach cleanup doesn't register (it relies on a global test
// hook), so every test in a file kept stacking a fresh <App/> on top of the
// last one — producing "multiple elements found" failures that only showed
// up once more than one test ran per file. Cleaning up explicitly instead.
afterEach(() => {
  cleanup();
});
