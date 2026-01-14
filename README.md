# Address Splitter

A TypeScript/JavaScript utility for intelligently splitting addresses into two lines based on unit indicators and street types. Supports US, Canadian, and Mexican address formats.

## What It Does

The Address Splitter analyzes address strings and splits them into two logical lines:
- **Line 1**: Street address (number, street name, street type)
- **Line 2**: Unit/apartment information (if present)

### Key Features

- **Smart Unit Detection**: Recognizes unit indicators (apt, suite, unit, floor, etc.) and splits at the LAST occurrence
- **Street Type Recognition**: Identifies street types (street, avenue, boulevard, etc.) and preserves them with street names
- **Directional Support**: Handles directional prefixes/suffixes (North, South, East, West, etc.)
- **Canadian Address Support**: Properly handles Canadian directional suffixes (e.g., "Street North")
- **Mexican Address Support**: Recognizes Mexican unit indicators (interior, departamento, piso, etc.)
- **Edge Case Handling**: Prevents false splits when unit words are part of street names
- **PO Box Support**: Keeps PO Box addresses entirely in line 1
- **Hash Symbol Detection**: Recognizes # as a unit indicator (both spaced and attached)

### Splitting Logic

The splitter uses a priority-based strategy:

1. **Special Cases**: PO Boxes, attached hash symbols
2. **Unit Indicators**: Splits at the LAST unit indicator found (apt, suite, unit, floor, etc.)
3. **Street Types**: Splits after street type + optional directional suffix
4. **Fallback**: Keeps entire address in line 1 if no patterns match

## Installation

```bash
npm install
```

## Quick Start Validation

After installation, verify everything works:

```bash
# Run all tests to verify functionality
npm test

# Check code style compliance
npm run lint

# Run full validation (strict linting + tests)
npm run validate

# Compile TypeScript to JavaScript
npm run compile
```

## Usage

### TypeScript

```typescript
import { splitAddress } from './src/addressSplitter';

const result = splitAddress('123 Main Street Apt 4B');
console.log(result);
// { line1: '123 Main Street', line2: 'Apt 4B' }
```

### JavaScript

```javascript
const { splitAddress } = require('./src/addressSplitter');

const result = splitAddress('456 Oak Avenue Suite 200');
console.log(result);
// { line1: '456 Oak Avenue', line2: 'Suite 200' }
```

### Examples

```typescript
// Standard US address with unit
splitAddress('123 Main Street Apt 4B')
// → { line1: '123 Main Street', line2: 'Apt 4B' }

// Multiple units (splits at LAST unit indicator)
splitAddress('123 Main St Bldg 5 Apt 201')
// → { line1: '123 Main St Bldg 5', line2: 'Apt 201' }

// Canadian address with directional suffix
splitAddress('100 King Street North Unit 5')
// → { line1: '100 King Street North', line2: 'Unit 5' }

// Mexican address
splitAddress('Av. Insurgentes 123 Interior 4')
// → { line1: 'Av. Insurgentes 123', line2: 'Interior 4' }

// Hash symbol
splitAddress('789 Pine Road #3C')
// → { line1: '789 Pine Road', line2: '#3C' }

// PO Box (no split)
splitAddress('PO Box 1234')
// → { line1: 'PO Box 1234', line2: '' }

// No unit (no split)
splitAddress('456 Elm Street')
// → { line1: '456 Elm Street', line2: '' }
```

## Running Tests

The project uses Jest with CSV-based test cases for comprehensive coverage.

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

Tests are defined in `tests/address-test-cases.csv` and cover:
- Standard US addresses with units
- Simple addresses without units
- Directional addresses (N, S, E, W, NE, NW, SE, SW)
- Canadian addresses with directional suffixes
- Mexican addresses
- Long street names
- Edge cases (unit words in street names)
- Hash symbol variations
- Multiple unit indicators
- Property descriptors (Penthouse, Basement, etc.)
- Rural routes and highway addresses
- PO Boxes
- Fallback behavior

## Development

### Available Commands

```bash
# Testing
npm test              # Run all tests
npm run test:watch   # Run tests in watch mode

# Code Quality
npm run lint         # Check code style
npm run lint:fix     # Auto-fix linting issues
npm run lint:strict  # Strict linting (80 char, no single-letter vars)
npm run validate     # Run strict linting + tests (pre-commit check)

# Build
npm run compile      # Compile TypeScript to JavaScript
npm run clean        # Clean build artifacts
```

### Code Quality

The project follows the [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html) using `gts`.

### Code Style Rules

- **Line Length**: Maximum 80 characters per line
- **Variable Naming**: Descriptive names required; no single-letter variables
- **Comments**: Detailed comments explaining logic and rules
- **Formatting**: Consistent formatting via Prettier and ESLint

## Project Structure

```
address-split/
├── src/
│   └── addressSplitter.ts      # Main TypeScript implementation
├── tests/
│   ├── address-test-cases.csv  # Test data (CSV format)
│   └── addressSplitter.csv.test.ts  # Jest test suite
├── scratch/                     # Experimental code
├── .amazonq/
│   └── rules/
│       └── project-rules.md    # Project rules and guidelines
├── package.json
├── tsconfig.json
├── jest.config.js
└── eslint.config.js
```

## Supported Address Formats

### Unit Indicators
- US/Canada: apt, apartment, unit, ste, suite, bld, bldg, building, floor, room, pmb, #
- Mexico: int, interior, depto, departamento, piso, edificio, edif, local, oficina, ofic
- Supports abbreviated forms with periods (Apt., Ste., Unit., etc.)

### Street Types
street, st, avenue, ave, boulevard, blvd, road, rd, drive, dr, lane, ln, way, court, ct, circle, cir, place, pl, parkway, pkwy, highway, hwy

### Directionals
north, south, east, west, northeast, northwest, southeast, southwest, n, s, e, w, ne, nw, se, sw

### Special Cases
- **PO Boxes**: Kept entirely in line 1
- **Property Descriptors**: Penthouse, Basement, Rear, Upper, Lower, Trailer, Loft, Attic (NOT treated as unit indicators)
- **Box/Lot/Space**: NOT treated as unit indicators (kept in line 1) to avoid false positives
- **PMB Exception**: PMB (Private Mail Box) IS treated as a unit indicator when appearing with street addresses

## Contributing

1. Follow the Google TypeScript Style Guide
2. Add test cases to `tests/address-test-cases.csv` for new features
3. Run `npm run validate` before committing
4. Ensure all tests pass and linting is clean

## License

ISC
