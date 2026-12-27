/// <reference types="bun-types/test" />
// Types for the bun:test runner used by the test files. TypeScript 6 no longer loads @types/* by
// default, and loading all of bun-types would add Bun globals to app code, so only bun:test is loaded.
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

declare module 'bun:test' {
  interface Matchers<T = unknown> extends TestingLibraryMatchers<any, T> {}
  interface AsymmetricMatchers extends TestingLibraryMatchers<any, any> {}
}
