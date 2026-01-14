// Test script to split a single address into separate lines
const {splitAddress} = require('./addressSplitter');

// Test cases - US/Canada address formats
const tests = [
  '123 Main Street Apt 4B',
  '456 Oak Avenue Building C',
  '789 Elm Boulevard Suite 200',
  '321 Pine Street',
  '654 Maple Avenue',
];

console.log('Address Splitting Tests:\n');
tests.forEach((test, i) => {
  console.log(`Test ${i + 1}:`);
  console.log(`Input: "${test}"`);
  const result = splitAddress(test);
  console.log(`Output Line 1: "${result.line1}"`);
  console.log(`Output Line 2: "${result.line2}"`);
  console.log('---');
});
