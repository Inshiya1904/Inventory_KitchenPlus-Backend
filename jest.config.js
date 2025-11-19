// /** @type {import('ts-jest').JestConfigWithTsJest} */
// module.exports = {
//   preset: "ts-jest",            // TypeScript के लिए Jest preset
//   testEnvironment: "node",      // Node.js backend के लिए environment
//   roots: ["<rootDir>/src"],     // Test files src folder के अंदर खोजो
//   transform: {
//     "^.+\\.ts$": "ts-jest"      // .ts files को ts-jest से compile करो
//   },
//   testMatch: [
//     "**/tests/**/*.test.ts"     // src/tests/ में .test.ts files run होंगी
//   ],
//   moduleFileExtensions: ["ts", "js", "json", "node"],
//   verbose: true
// };

module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testTimeout: 30000,

  setupFiles: ["<rootDir>/src/tests/setup-env.ts"],
  setupFilesAfterEnv: ["<rootDir>/src/tests/setup.ts"],

  moduleNameMapper: {
    "^../middleware/authMiddleware$": "<rootDir>/src/__mocks__/authMiddleware.ts",
    // "^../middleware/roleMiddleware$": "<rootDir>/src/__mocks__/roleMiddleware.ts",
    "^../models/permissionModel$": "<rootDir>/src/__mocks__/permissionModel.ts",
    "^../services/ocrService$": "<rootDir>/src/__mocks__/ocrService.ts"
  },

  modulePathIgnorePatterns: ["<rootDir>/dist/"],
};
