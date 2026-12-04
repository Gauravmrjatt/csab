/**
 * Filter options for the predictor form.
 *
 * The options are derived from the JoSAA dataset at runtime, so this is a thin
 * facade over `./data` that keeps a stable import path for the predictor pages.
 *
 * Import `FilterOptions` as a type only from client components — the underlying
 * module reads the dataset from disk and is server-only.
 */
export { getFilterOptions, type FilterOptions } from './data'
