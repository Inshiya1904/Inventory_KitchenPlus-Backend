/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",            // TypeScript के लिए Jest preset
  testEnvironment: "node",      // Node.js backend के लिए environment
  roots: ["<rootDir>/src"],     // Test files src folder के अंदर खोजो
  transform: {
    "^.+\\.ts$": "ts-jest"      // .ts files को ts-jest से compile करो
  },
  testMatch: [
    "**/tests/**/*.test.ts"     // src/tests/ में .test.ts files run होंगी
  ],
  moduleFileExtensions: ["ts", "js", "json", "node"],
  verbose: true
};
