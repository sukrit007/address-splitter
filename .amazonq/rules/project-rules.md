# libpostal-test Project Rules

## Code Organization
- Main implementation in root: `addressSplitter.js`
- TypeScript version in `src/`: `addressSplitter.ts`
- Experimental code in `scratch/` directory
- Tests in `tests/` directory with CSV-based test data

## Address Splitting Logic Rules
- **Unit Detection Priority**: Look for unit indicators (apt, apartment, unit, ste, suite, bld, bldg, building, floor, room, penthouse, basement, rear, upper, lower, trailer, loft, attic, pmb, #)
- **Unit Indicators with Dots**: Support abbreviated forms with periods (Apt., Ste., Bld., Unit., Floor., Room.)
- **Multiple Units**: When multiple unit indicators are present, split at the LAST unit indicator (e.g., "123 Main St Bldg 5 Apt 201" splits at "Apt")
- **Street Type Preservation**: Keep street types with street names (street, st, avenue, ave, boulevard, blvd, road, rd, drive, dr, lane, ln, way, court, ct, circle, cir, place, pl, parkway, pkwy, highway, hwy)
- **Directional Handling**: Preserve directional prefixes/suffixes with street names (north, south, east, west, northeast, northwest, southeast, southwest, n, s, e, w, ne, nw, se, sw)
- **Canadian Directional Suffixes**: Keep directionals after street types (e.g., "Street North", "Boulevard West")
- **Edge Case Handling**: Don't split when unit words are part of street names (e.g., "Apartment Road", "Apt. Rd")
- **Hash Symbol Handling**: Detect hash symbols (#) both spaced and attached to words as unit indicators
- **PO Box Handling**: Keep PO Box addresses entirely in line1
- **Box/Lot/Space Handling**: Box, Mailbox, Lot, Space are NOT treated as unit indicators (kept in line1) to avoid false positives in rural routes and standalone addresses
- **PMB Exception**: PMB (Private Mail Box) IS treated as a unit indicator when appearing with street addresses
- **Fallback Behavior**: When no recognizable patterns are found (no unit indicators or street types), keep entire address in line1
- **Comma Preservation**: Preserve commas in addresses as-is (handled naturally by word splitting)

## Testing Standards
- Use Jest framework for all tests
- Run tests with `npm test` or `npm run test:watch`
- All test cases stored in CSV file: `tests/address-test-cases.csv`
- CSV format: input,expectedLine1,expectedLine2,category
- Test file: `tests/addressSplitter.csv.test.ts` reads CSV and generates tests
- Maintain test coverage for all core functionality
- Test categories:
  - Standard US addresses with units
  - Simple addresses without units
  - Directional addresses
  - Canadian addresses
  - Long street names
  - Edge cases
  - Hash symbol addresses
  - Additional variations
  - Fallback behavior
  - Numbered streets
  - Compass abbreviations
  - Rural routes
  - Highway addresses
  - Fractions
  - Ranges
  - Multiple units (split at last unit indicator)
  - Unit variations (Penthouse, Basement, Rear, Upper, Lower, Trailer, Loft, Attic)
  - Box variations (Box, Mailbox, PMB - only PMB splits with street addresses)
  - Lot numbers (Lot, Space - kept in line1, not treated as unit indicators)
- Test both positive and negative cases
- Include comprehensive unit indicator variations

## Code Quality & Linting
- Use Google TypeScript Style Guide via gts (https://google.github.io/styleguide/tsguide.html)
- Run `npm run lint` to check code style with gts
- Run `npm run lint:strict` to enforce strict Google style rules (80 char line limit, variable naming)
- Run `npm run lint:fix` to auto-fix issues
- Run `npm run validate` to run strict linting + tests before commits
- Follow consistent code formatting
- Address all linting warnings before commits
- **Line Length**: Maximum 80 characters per line (enforced by ESLint max-len rule)
- **Variable Naming**: Use descriptive names; NO single-letter variables allowed (enforced by ESLint id-length rule)
- **Long Regex**: Break long regex patterns across multiple lines or extract to constants with descriptive names

## Code Style
- Use semantic variable names (unitIndicators, streetTypes, directionals)
- Include detailed comments explaining logic
- Handle edge cases explicitly
- Return consistent object structure: `{ line1: string, line2: string }`
- Use regular expressions for pattern matching

## File Naming
- Main files: camelCase (addressSplitter.js)
- Test files: [filename].csv.test.ts for CSV-based tests
- TypeScript files: .ts extension in src/ directory
- Experimental files: descriptive names in scratch/
- Test data: address-test-cases.csv

## Dependencies
- Keep minimal production dependencies
- Use Jest for testing
- Use ts-jest for TypeScript test support
- Maintain package.json with proper scripts configuration

## Error Handling
- Handle empty/null inputs gracefully
- Validate input before processing
- Provide fallback logic when semantic parsing fails (keep in line1)
- Ensure splitIndex bounds checking