import { slugify } from '@samline/string'

import { slugifyOptions, type SlugCharMap } from './slug.js'
import {
  unformatCreditCard,
  unformatGeneral,
  unformatNumeral,
  type DatePatternType,
  type DateUnit,
  type FormatCreditCardOptions,
  type FormatDateOptions,
  type FormatGeneralOptions,
  type FormatNumeralOptions,
  type FormatTimeOptions,
  type TimePatternType,
  type TimeUnit,
} from './engine/index.js'

export type {
  DatePatternType,
  NumeralThousandsGroupStyle,
  TimePatternType,
} from './engine/index.js'

export type FormatType =
  | 'general'
  | 'phone'
  | 'numeral'
  | 'date'
  | 'time'
  | 'creditCard'
  | 'creditCardType'
  | 'text'
  | 'slug'

type ExtraFormatOptions = {
  /** `slug`: literal replacements applied first, for example `{ '&': 'y' }`. */
  replacements?: Readonly<Record<string, string>>
  /** `slug`: maximum length, cut at a separator when possible. */
  maxLength?: number
  /**
   * `slug`: transliterate other scripts before slugging: `'cyrillic'`,
   * `'greek'`, `'german'`, your own map such as `{ ä: 'ae' }`, or several
   * merged in order. Without it, letters outside Latin are dropped.
   */
  charMap?: SlugCharMap
  /** `slug`: characters kept as they are, for example `'._'`. */
  preserve?: string
  country?: string
  dateRawPattern?: DatePatternType
  dateRawPatternDelimiter?: string
  timeRawPattern?: TimePatternType
  timeRawPatternDelimiter?: string
  /**
   * @deprecated Use `suffix` instead. When `true` (and `suffix` is not
   * provided), `prefix` is repurposed as a tail decoration. Prefer the
   * dedicated `suffix` option which is independent of `prefix`.
   */
  tailPrefix?: boolean
  /**
   * Controls how the `prefix` option is applied to `general` formats.
   *
   * - `'lock'` (default): the user types only the suffix; the formatter
   *   re-prepends the configured prefix on every call. If the input
   *   happens to start with the prefix (paste case), the prefix is
   *   stripped before processing the suffix. Use this for cases like
   *   `EASY123456789` where the prefix is auto-decorated onto the digits.
   * - `'passthrough'`: the user types (or pastes) the prefix themselves
   *   alongside the suffix. The formatter lets every keystroke stick,
   *   including partial-prefix typing such as `E` for a configured prefix
   *   `EASY`. Useful when the prefix lives in the data the user is
   *   transcribing and shouldn't be auto-replaced.
   */
  prefixMode?: 'lock' | 'passthrough'
  /**
   * Whether the `raw` mirror includes the configured `prefix`.
   *
   * - `false` (default): `raw` excludes the prefix and returns only the
   *   digits / typed suffix (matches the historical `getRawValue` shape).
   *   Use when the backend expects a digits-only canonical value.
   * - `true`: `raw` includes the prefix, producing a fully-canonical
   *   value such as `EASY123456789` ready to ship to a backend that
   *   expects the prefix as part of the identifier.
   */
  rawPrefix?: boolean
  /**
   * Tail decoration appended at the end of the displayed `general` value
   * (e.g. `' USD'` or `'-END'`). Symmetric with `prefix`: the formatter
   * handles it on its own instead of the engine's `tailPrefix`, which only
   * reuses the `prefix` string.
   *
   * When both `suffix` and `prefix + tailPrefix: true` are configured,
   * `suffix` wins.
   */
  suffix?: string
  /**
   * Controls how the `suffix` option is applied to `general` formats.
   * Mirrors `prefixMode`:
   *
   * - `'lock'` (default): the user types only the body; the formatter
   *   auto-appends the configured suffix on every call.
   * - `'passthrough'`: the user types (or pastes) the suffix themselves
   *   alongside the body. The formatter lets every keystroke stick,
   *   including partial-suffix typing such as `U` for a configured suffix
   *   `USD`.
   */
  suffixMode?: 'lock' | 'passthrough'
  /**
   * Whether the `raw` mirror includes the configured `suffix`. Mirrors
   * `rawPrefix`:
   *
   * - `false` (default): `raw` excludes the suffix.
   * - `true`: `raw` includes the suffix, producing a fully-canonical
   *   `prefix + body + suffix` value ready to ship to a backend.
   */
  rawSuffix?: boolean
  /**
   * Pad the decimal part of a `'numeral'` `raw` with zeros up to
   * `numeralDecimalScale` (`'1234.5'` → `'1234.50'`, `'1234'` → `'1234.00'`).
   * Independent of `numeralDecimalPadding`, which only pads `formatted`.
   * Defaults to `false`: `raw` keeps what was typed, without padding zeros.
   */
  rawDecimalPadding?: boolean
  /**
   * Controls how `format()` interprets a `'date'` or `'time'` input during
   * the live-keystroke preprocessing step (the call that runs before
   * the engine's `formatDate` / `formatTime`).
   *
   * - `'auto'` (default since v2.0.0, recommended): the input is
   *   inspected for the presence of the configured `delimiter` and the
   *   length of its digit-only body. A value with no delimiters and a
   *   digit length that matches the raw pattern (e.g. 8 digits for a
   *   `['Y','m','d']` raw) is treated as raw; anything else (a value
   *   with delimiters, or a partial value) is treated as display. This
   *   covers the realistic "general purpose" case: a server-pre-filled
   *   raw (Blade `old()`) lands in the input without delimiters and is
   *   correctly converted to display; a user keystroke in display order
   *   (with delimiters, or a partial value) is processed as display and
   *   the engine inserts the missing separators. The only edge case is a
   *   paste of exactly the raw-pattern digit count with no delimiter
   *   (e.g. pasting `"12121990"` into a `d/m/Y` + `Ymd` field); callers
   *   that need to disambiguate that case can pass `'display'` or `'raw'`
   *   explicitly.
   * - `'display'` (v1.x default, still supported as opt-in): the input
   *   is treated as already in display order. Use this for input event
   *   listeners that receive display-order values without any
   *   pre-segmentation by the caller.
   * - `'raw'` (legacy, opt-in): the input is treated as raw-formatted,
   *   segmented according to `dateRawPattern` / `timeRawPattern`, and
   *   re-emitted in `datePattern` / `timePattern` order. Use this when
   *   the caller knows the value is always in raw form (e.g. a
   *   pre-existing API contract that stores the canonical raw).
   *
   * The `getRawValue()` round-trip path (the inverse direction, used by
   * `format()`'s own `raw` mirror) is unaffected by this option — it
   * always uses `dateRawPattern` / `timeRawPattern` to derive the raw
   * value from the formatted display.
   */
  interpretInputAs?: 'display' | 'raw' | 'auto'
}

export type FormatOptions = Partial<
  FormatGeneralOptions &
    FormatNumeralOptions &
    FormatDateOptions &
    FormatTimeOptions &
    FormatCreditCardOptions
> &
  ExtraFormatOptions

type DateSegmentKey = 'day' | 'month' | 'year'
type TimeSegmentKey = 'hours' | 'minutes' | 'seconds'

const DEFAULT_DATE_PATTERN: DatePatternType = ['d', 'm', 'Y']
const DEFAULT_DATE_RAW_PATTERN: DatePatternType = ['Y', 'm', 'd']
const DEFAULT_DATE_RAW_PATTERN_DELIMITER = '-'
const DEFAULT_TIME_PATTERN: TimePatternType = ['h', 'm', 's']
const DEFAULT_TIME_RAW_PATTERN: TimePatternType = ['h', 'm']
const DEFAULT_TIME_RAW_PATTERN_DELIMITER = ':'

const getDateSegmentKey = (unit: DateUnit): DateSegmentKey => {
  switch (unit.toLowerCase()) {
    case 'd':
      return 'day'
    case 'm':
      return 'month'
    default:
      return 'year'
  }
}

const getDateUnitLength = (unit: DateUnit): 2 | 4 => (unit === 'Y' ? 4 : 2)

const normalizeDateSegment = (segment: string, unit: DateUnit): string => {
  if (!segment) return ''

  switch (unit) {
    case 'y':
      return segment.slice(-2)
    case 'Y':
      return segment.slice(0, 4)
    default:
      return segment.slice(0, 2)
  }
}

const getDateSegments = (
  value: string,
  pattern: DatePatternType
): Partial<Record<DateSegmentKey, string>> => {
  const digits = value.replace(/[^\d]/g, '')
  const segments: Partial<Record<DateSegmentKey, string>> = {}
  let start = 0

  for (const unit of pattern) {
    const end = start + getDateUnitLength(unit)
    const segment = digits.slice(start, end)

    if (segment) {
      segments[getDateSegmentKey(unit)] = segment
    }

    start = end
  }

  return segments
}

const formatDateSegments = (
  segments: Partial<Record<DateSegmentKey, string>>,
  pattern: DatePatternType,
  delimiter = ''
): string =>
  pattern
    .map(unit => normalizeDateSegment(segments[getDateSegmentKey(unit)] ?? '', unit))
    .filter(Boolean)
    .join(delimiter)

const getTimeSegmentKey = (unit: TimeUnit): TimeSegmentKey => {
  switch (unit) {
    case 'h':
      return 'hours'
    case 'm':
      return 'minutes'
    default:
      return 'seconds'
  }
}

const getTimeSegments = (
  value: string,
  pattern: TimePatternType
): Partial<Record<TimeSegmentKey, string>> => {
  const digits = value.replace(/[^\d]/g, '')
  const segments: Partial<Record<TimeSegmentKey, string>> = {}
  let start = 0

  for (const unit of pattern) {
    const end = start + 2
    const segment = digits.slice(start, end)

    if (segment) {
      segments[getTimeSegmentKey(unit)] = segment
    }

    start = end
  }

  return segments
}

const formatTimeSegments = (
  segments: Partial<Record<TimeSegmentKey, string>>,
  pattern: TimePatternType,
  delimiter = ''
): string =>
  pattern
    .map(unit => (segments[getTimeSegmentKey(unit)] ?? '').slice(0, 2))
    .filter(Boolean)
    .join(delimiter)

// Heuristics that power the v2.0.0 `interpretInputAs: 'auto'` default.
// Both helpers return `true` when the value looks like the canonical raw
// form (no delimiters present, digit length matches the configured raw
// pattern) and `false` otherwise. The caller is expected to fall back to
// the display interpretation in the `false` branch — the engine's
// `formatDate` / `formatTime` then segments the digits by `datePattern` /
// `timePattern` as it does for any partial-typed value.

const getRawPatternLength = (pattern: readonly string[]): number =>
  pattern.reduce((acc, unit) => acc + getDateUnitLength(unit as DateUnit), 0)

const getTimePatternLength = (pattern: readonly string[]): number => pattern.length * 2

const looksLikeRawDate = (value: string, options: FormatOptions): boolean => {
  if (!value) return false
  const delimiter = options.delimiter ?? '/'
  // Every string includes the empty string. Guard this check so
  // `delimiter: ''` can still participate in the auto heuristic.
  if (delimiter.length > 0 && value.includes(delimiter)) return false
  const rawPattern = options.dateRawPattern ?? DEFAULT_DATE_RAW_PATTERN
  const expectedLength = getRawPatternLength(rawPattern)
  const digits = value.replace(/\D/g, '')
  return digits.length === expectedLength
}

const looksLikeRawTime = (value: string, options: FormatOptions): boolean => {
  if (!value) return false
  const delimiter = options.delimiter ?? ':'
  if (delimiter.length > 0 && value.includes(delimiter)) return false
  const rawPattern = options.timeRawPattern ?? options.timePattern ?? DEFAULT_TIME_RAW_PATTERN
  const expectedLength = getTimePatternLength(rawPattern)
  const digits = value.replace(/\D/g, '')
  return digits.length === expectedLength
}

/**
 * Convert a raw date string (e.g. `2026-05-12`) into the digit order of the
 * display pattern (e.g. `12/05/2026` → `12052026`).
 *
 * The output is intentionally digits-only and un-delimited — the caller is
 * expected to pass the result through the engine's `formatDate` (or an
 * equivalent) to add the configured delimiter. The source pattern is
 * `dateRawPattern`; the target pattern is `datePattern`.
 *
 * This is the **legacy round-trip helper**. It is exported because it is
 * useful in isolation, but `format()` no longer calls it by default — see
 * `interpretInputAs` in `FormatOptions` for the live-keystroke preprocessing
 * step.
 */
export const looksLikeRawDateValue = (value: string, options: FormatOptions = {}): boolean =>
  looksLikeRawDate(value, options)

export const looksLikeRawTimeValue = (value: string, options: FormatOptions = {}): boolean =>
  looksLikeRawTime(value, options)

export const getDateValueFromRaw = (value: string, options: FormatOptions = {}): string => {
  // When the caller only customises `datePattern` (display), mirror that
  // pattern as the raw source pattern. This keeps the round-trip self-
  // consistent for the common case where the user types in display order
  // and the backend wants the same order. See getDateRawValue for the
  // inverse direction.
  const sourcePattern = options.dateRawPattern ?? options.datePattern ?? DEFAULT_DATE_RAW_PATTERN
  const targetPattern = options.datePattern ?? DEFAULT_DATE_PATTERN

  return formatDateSegments(getDateSegments(value, sourcePattern), targetPattern)
}

/**
 * Convert a raw time string (e.g. `14:30`) into the digit order of the
 * display pattern (e.g. `14:30:00` → `1430`).
 *
 * The output is intentionally digits-only and un-delimited — the caller is
 * expected to pass the result through the engine's `formatTime` (or an
 * equivalent) to add the configured delimiter and pad missing segments.
 * The source pattern is `timeRawPattern`; the target pattern is
 * `timePattern`.
 *
 * This is the **legacy round-trip helper**. It is exported because it is
 * useful in isolation, but `format()` no longer calls it by default — see
 * `interpretInputAs` in `FormatOptions` for the live-keystroke preprocessing
 * step.
 */
export const getTimeValueFromRaw = (value: string, options: FormatOptions = {}): string => {
  const sourcePattern = options.timeRawPattern ?? options.timePattern ?? DEFAULT_TIME_RAW_PATTERN
  const targetPattern = options.timePattern ?? DEFAULT_TIME_PATTERN

  return formatTimeSegments(getTimeSegments(value, sourcePattern), targetPattern)
}

const getDateRawValue = (value: string, options: FormatOptions = {}): string => {
  // Mirror the raw pattern to `datePattern` when the caller didn't set it,
  // and mirror `delimiter` to `dateRawPatternDelimiter`. Keeps the
  // display ↔ raw round-trip self-consistent for callers that only
  // configure `datePattern` + `delimiter`.
  const sourcePattern = options.datePattern ?? DEFAULT_DATE_PATTERN
  const targetPattern = options.dateRawPattern ?? options.datePattern ?? DEFAULT_DATE_RAW_PATTERN
  const delimiter =
    options.dateRawPatternDelimiter ?? options.delimiter ?? DEFAULT_DATE_RAW_PATTERN_DELIMITER

  return formatDateSegments(getDateSegments(value, sourcePattern), targetPattern, delimiter)
}

const getTimeRawValue = (value: string, options: FormatOptions = {}): string => {
  // Mirror the raw pattern to `timePattern` when the caller didn't set it,
  // and mirror `delimiter` to `timeRawPatternDelimiter`. Keeps the
  // display ↔ raw round-trip self-consistent for callers that only
  // configure `timePattern` + `delimiter`. (Matches the 1.1.1 fix that
  // was applied to `getDateRawValue` but never ported to the time branch.)
  const sourcePattern = options.timePattern ?? DEFAULT_TIME_PATTERN
  const targetPattern = options.timeRawPattern ?? options.timePattern ?? DEFAULT_TIME_RAW_PATTERN
  const delimiter =
    options.timeRawPatternDelimiter ?? options.delimiter ?? DEFAULT_TIME_RAW_PATTERN_DELIMITER

  return formatTimeSegments(getTimeSegments(value, sourcePattern), targetPattern, delimiter)
}

/**
 * Strip a configured `prefix` from either the start or the end of `value`.
 * `tailPrefix: true` treats the prefix as a suffix.
 */
export const stripPrefixAndSuffix = (value: string, options: FormatOptions = {}): string => {
  if (!value) return value

  const { prefix, suffix } = options
  const tailPrefix = options.tailPrefix ?? false

  let result = value

  if (suffix && result.endsWith(suffix)) {
    result = result.slice(0, -suffix.length)
  }

  if (prefix && tailPrefix && result.endsWith(prefix)) {
    result = result.slice(0, -prefix.length)
  } else if (prefix && !tailPrefix && result.startsWith(prefix)) {
    result = result.slice(prefix.length)
  }

  return result
}

const DEFAULT_NUMERAL_DECIMAL_SCALE = 2

/**
 * Pad a dot-decimal raw numeral to exactly `scale` fraction digits. Values
 * without digits (`''`, `'-'`) and a zero scale are left unchanged.
 */
const padRawDecimals = (raw: string, scale: number): string => {
  if (scale <= 0 || !/\d/.test(raw)) return raw
  const [integer = '', fraction = ''] = raw.split('.')
  const sign = integer.startsWith('-') ? '-' : ''
  const digits = integer.replace('-', '') || '0'
  return `${sign}${digits}.${fraction.slice(0, scale).padEnd(scale, '0')}`
}

/**
 * Convert a formatted value back into its raw counterpart (digits only,
 * canonical structure ready to ship to a backend).
 */
export const getRawValue = (
  value: string,
  formatType: FormatType,
  options: FormatOptions = {}
): string => {
  if (!value) return ''

  const cleanValue = stripPrefixAndSuffix(value, options)

  switch (formatType) {
    case 'numeral': {
      const numeralOpts: { numeralDecimalMark?: string } = {}
      if (options.numeralDecimalMark !== undefined) {
        numeralOpts.numeralDecimalMark = options.numeralDecimalMark
      }
      const raw = unformatNumeral(cleanValue, numeralOpts)
      if (options.rawDecimalPadding === true) {
        return padRawDecimals(raw, options.numeralDecimalScale ?? DEFAULT_NUMERAL_DECIMAL_SCALE)
      }
      // Padding zeros are display-only: drop trailing decimal zeros (and a
      // bare decimal point) so `raw` is the same before and after padding.
      if (options.numeralDecimalPadding !== true || !raw.includes('.')) return raw
      let end = raw.length
      while (raw[end - 1] === '0') end--
      return raw.slice(0, raw[end - 1] === '.' ? end - 1 : end)
    }

    case 'creditCard':
    case 'creditCardType':
      return unformatCreditCard(cleanValue)

    case 'text':
      return cleanValue

    case 'slug':
      return slugify(cleanValue, slugifyOptions(options))

    case 'general': {
      const generalOpts: {
        delimiter?: string
        delimiters?: string[]
      } = {}
      if (options.delimiter !== undefined) generalOpts.delimiter = options.delimiter
      if (options.delimiters !== undefined) generalOpts.delimiters = options.delimiters
      return unformatGeneral(cleanValue, generalOpts)
    }

    case 'date':
      return getDateRawValue(cleanValue, options)

    case 'time':
      return getTimeRawValue(cleanValue, options)

    case 'phone':
      return cleanValue.replace(/[^\d+]/g, '')

    default:
      return cleanValue.replace(/\s+/g, '')
  }
}
