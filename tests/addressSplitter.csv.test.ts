import {splitAddress} from '../src/addressSplitter';
import * as fs from 'fs';
import * as path from 'path';

interface TestCase {
  input: string;
  expectedLine1: string;
  expectedLine2: string;
  category: string;
}

function parseCSV(filePath: string): TestCase[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim());

  return lines.slice(1).map(line => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let idx = 0; idx < line.length; idx++) {
      const char = line[idx];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current);
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current);

    return {
      input: values[0] || '',
      expectedLine1: values[1] || '',
      expectedLine2: values[2] || '',
      category: values[3] || '',
    };
  });
}

describe('Address Splitter - CSV Test Cases', () => {
  const testCases = parseCSV(path.join(__dirname, 'address-test-cases.csv'));

  const groupedTests = testCases.reduce(
    (acc, testCase) => {
      if (!acc[testCase.category]) {
        acc[testCase.category] = [];
      }
      acc[testCase.category].push(testCase);
      return acc;
    },
    {} as Record<string, TestCase[]>,
  );

  Object.entries(groupedTests).forEach(([category, cases]) => {
    describe(category, () => {
      cases.forEach(testCase => {
        test(`should handle: "${testCase.input}"`, () => {
          expect(splitAddress(testCase.input)).toEqual({
            line1: testCase.expectedLine1,
            line2: testCase.expectedLine2,
          });
        });
      });
    });
  });
});
