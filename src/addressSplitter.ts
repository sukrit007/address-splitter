/**
 * Address Splitter Module
 *
 * Splits addresses into two lines based on unit indicators and street types.
 * Follows rules defined in .amazonq/rules/project-rules.md
 *
 * Splitting Strategy:
 * 1. Special cases: PO Box, attached hash symbols
 * 2. Unit indicators: Split at the LAST unit indicator found
 * 3. Street types: Split after street type + directional suffix
 * 4. Fallback: Keep entire address in line1
 */

interface AddressSplit {
  line1: string;
  line2: string;
}

// Sentinel value for "not found" instead of magic number -1
const NOT_FOUND = -1;

/**
 * Unit indicators pattern (Rule: Unit Detection Priority)
 * US/Canada: apt, apartment, unit, ste, suite, bld, bldg, building,
 * floor, room, pmb, lot, space, #
 * Mexico: int, interior, depto, departamento, piso, edificio, edif,
 * local, oficina, ofic
 * Supports optional periods (Rule: Unit Indicators with Dots)
 * Excludes: penthouse, basement, rear, upper, lower, trailer, loft,
 * attic (these are property descriptors, not unit identifiers)
 */
const UNIT_PATTERN =
  'apt\\.?|apartment|unit\\.?|ste\\.?|suite|' +
  'bld\\.?|bldg\\.?|building|floor\\.?|room\\.?|' +
  'int\\.?|interior|depto\\.?|departamento|piso|' +
  'edificio|edif\\.?|local|oficina|ofic\\.?|' +
  'pmb|lot|space|#';
const UNIT_INDICATORS = new RegExp(`^(${UNIT_PATTERN})$`, 'i');

/**
 * Street type pattern (Rule: Street Type Preservation)
 * Includes: street, st, avenue, ave, boulevard, blvd, road, rd,
 * drive, dr, lane, ln, way, court, ct, circle, cir, place, pl,
 * parkway, pkwy, highway, hwy
 */
const STREET_PATTERN =
  'street|st|avenue|ave|boulevard|blvd|road|rd|' +
  'drive|dr|lane|ln|way|court|ct|circle|cir|' +
  'place|pl|parkway|pkwy|highway|hwy';
const STREET_TYPES = new RegExp(`^(${STREET_PATTERN})$`, 'i');

/**
 * Directional pattern (Rule: Directional Handling)
 * Includes: north, south, east, west, northeast, northwest,
 * southeast, southwest, n, s, e, w, ne, nw, se, sw
 * Used for Canadian directional suffixes (e.g., "Street North")
 */
const DIR_PATTERN =
  'north|south|east|west|northeast|northwest|' +
  'southeast|southwest|n|s|e|w|ne|nw|se|sw';
const DIRECTIONALS = new RegExp(`^(${DIR_PATTERN})$`, 'i');

/**
 * Property descriptors that should NOT trigger address splitting
 * These describe the property type/location, not a unit number
 * Examples: Penthouse, Basement, Rear, Upper, Lower, Trailer, Loft, Attic
 */
const PROPERTY_DESCRIPTORS =
  /^(penthouse|basement|rear|upper|lower|trailer|loft|attic)$/i;

/**
 * Special case patterns
 * PO_BOX_PATTERN: Rule - PO Box Handling
 * ATTACHED_HASH_PATTERN: Rule - Hash Symbol Handling (attached)
 */
const PO_BOX_PATTERN = /^PO\s+Box/i;
const ATTACHED_HASH_PATTERN = /^(.+\s+\w+)(#\S+.*)$/;

/**
 * Checks for special address formats that bypass normal parsing
 *
 * Rule: PO Box Handling - Keep PO Box addresses entirely in line1
 * Rule: Hash Symbol Handling - Detect attached hash symbols
 *
 * @param trimmedAddress - The trimmed input address
 * @returns Split result if special case found, null otherwise
 */
function handleSpecialCases(trimmedAddress: string): AddressSplit | null {
  // Rule: PO Box Handling
  if (PO_BOX_PATTERN.test(trimmedAddress)) {
    return {line1: trimmedAddress, line2: ''};
  }

  // Rule: Hash Symbol Handling (attached, e.g., "123 Main St#456")
  const hashMatch = trimmedAddress.match(ATTACHED_HASH_PATTERN);
  if (hashMatch) {
    return {
      line1: hashMatch[1].trim(),
      line2: hashMatch[2].trim(),
    };
  }

  return null;
}

/**
 * Finds the last unit indicator in the address parts
 *
 * Rule: Multiple Units - Split at the LAST unit indicator
 * Rule: Edge Case Handling - Skip unit words that are part of
 * street names (e.g., "Apartment Road")
 *
 * @param parts - Array of address words
 * @returns Index of last unit indicator, or NOT_FOUND
 */
function findLastUnitIndicator(parts: string[]): number {
  let lastIndex = NOT_FOUND;

  for (let idx = 0; idx < parts.length; idx++) {
    if (UNIT_INDICATORS.test(parts[idx])) {
      // Rule: Edge Case Handling - Don't split if unit word is
      // part of street name (e.g., "Apt Road", "Suite Street")
      const isPartOfStreetName =
        idx + 1 < parts.length && STREET_TYPES.test(parts[idx + 1]);

      if (!isPartOfStreetName) {
        // Rule: Multiple Units - Keep updating to find LAST unit
        lastIndex = idx;
      }
    }
  }

  return lastIndex;
}

/**
 * Finds the index after the street type
 *
 * Rule: Street Type Preservation - Keep street types with names
 * Rule: Canadian Directional Suffixes - Keep directionals after
 * street types (e.g., "Street North", "Boulevard West")
 *
 * @param parts - Array of address words
 * @returns Index after street type (and directional), or NOT_FOUND
 */
function findStreetTypeIndex(parts: string[]): number {
  // Search backwards to find the last street type
  for (let idx = parts.length - 1; idx >= 0; idx--) {
    if (STREET_TYPES.test(parts[idx])) {
      // Check if followed by property descriptor - if so, don't split
      if (idx + 1 < parts.length && PROPERTY_DESCRIPTORS.test(parts[idx + 1])) {
        continue; // Skip this street type, keep looking
      }

      // Check if "Highway" followed by number (e.g., "Highway 101")
      // This is a highway designation, not a street address
      if (
        parts[idx].toLowerCase() === 'highway' &&
        idx + 1 < parts.length &&
        /^\d+$/.test(parts[idx + 1])
      ) {
        continue; // Skip this, it's a highway designation
      }

      // Rule: Canadian Directional Suffixes
      // Check for directional after street type
      const hasDirectionalSuffix =
        idx + 1 < parts.length && DIRECTIONALS.test(parts[idx + 1]);

      // Return index after street type + optional directional
      return hasDirectionalSuffix ? idx + 2 : idx + 1;
    }
  }

  return NOT_FOUND;
}

/**
 * Validates and normalizes the split index
 *
 * Rule: Fallback Behavior - When no patterns found, keep entire
 * address in line1
 * Rule: Error Handling - Ensure splitIndex bounds checking
 *
 * @param splitIndex - The proposed split index
 * @param maxLength - Maximum valid index (parts.length)
 * @returns Normalized split index
 */
function normalizeSplitIndex(splitIndex: number, maxLength: number): number {
  // Rule: Fallback Behavior - If no split point found or invalid,
  // return maxLength to keep everything in line1
  if (splitIndex === NOT_FOUND || splitIndex <= 0) {
    return maxLength;
  }

  // Rule: Error Handling - Ensure index doesn't exceed bounds
  return Math.min(splitIndex, maxLength);
}

/**
 * Splits an address into two lines based on unit indicators
 * and street types
 *
 * Returns: { line1: string, line2: string }
 * Rule: Comma Preservation - Commas preserved naturally by
 * word splitting
 *
 * @param address - The input address string
 * @returns Object with line1 and line2 properties
 */
function splitAddress(address: string): AddressSplit {
  const trimmedAddress = address.trim();

  // Strategy 1: Check for special cases first
  const specialCase = handleSpecialCases(trimmedAddress);
  if (specialCase) {
    return specialCase;
  }

  // Split address into words (Rule: Comma Preservation)
  const parts = trimmedAddress.split(/\s+/);

  // Strategy 2: Split at last unit indicator
  let splitIndex = findLastUnitIndicator(parts);

  // Strategy 3: If no unit found, split after street type
  if (splitIndex === NOT_FOUND) {
    splitIndex = findStreetTypeIndex(parts);
  }

  // Normalize and apply split
  const finalIndex = normalizeSplitIndex(splitIndex, parts.length);

  return {
    line1: parts.slice(0, finalIndex).join(' '),
    line2: parts.slice(finalIndex).join(' '),
  };
}

export {splitAddress, AddressSplit};
