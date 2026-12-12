/** @type {import('ts-jest').JestConfigWithTsJest} **/
export default {
  testEnvironment: "node",
  transform: {
    "^.+.tsx?$": ["ts-jest",{ tsconfig: "tsconfig.test.json" }],
  },
  testPathIgnorePatterns: [
    "node_modules",
    "e2e"
  ],
  moduleNameMapper: {
    '^server-only$': '<rootDir>/unit-test/mocks/server-only.cjs',
    '^ron-utils$': '<rootDir>/../ron-utils/src/main.ts',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@Store/(.*)$': '<rootDir>/src/store/$1',
    '@Src/constants': '<rootDir>/unit-test/mocks/constants.mock.ts',
    '@UnitTest/(.*)': '<rootDir>/unit-test/$1',
    '@Src/(.*)': '<rootDir>/src/$1',
  },
  // globalSetup: '<rootDir>/unit-test/global-setup.ts'
};
