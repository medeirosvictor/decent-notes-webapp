import { useState, useMemo, useCallback } from 'react'
import Fuse from 'fuse.js'

export interface FuzzySearchItem {
  [key: string]: any
}

export interface FuzzySearchOptions {
  keys: string[]
  threshold?: number
  includeScore?: boolean
  includeMatches?: boolean
  shouldSort?: boolean
  findAllMatches?: boolean
  minMatchCharLength?: number
  location?: number
  distance?: number
  isCaseSensitive?: boolean
}

export function useFuzzySearch<T extends FuzzySearchItem>(
  data: T[],
  options: FuzzySearchOptions
) {
  const [searchQuery, setSearchQuery] = useState('')

  // Initialize Fuse.js instance
  const fuse = useMemo(() => {
    if (!data || data.length === 0) return null

    return new Fuse(data, {
      keys: options.keys,
      threshold: options.threshold ?? 0.3,
      includeScore: options.includeScore ?? false,
      includeMatches: options.includeMatches ?? false,
      shouldSort: options.shouldSort ?? true,
      findAllMatches: options.findAllMatches ?? false,
      minMatchCharLength: options.minMatchCharLength ?? 1,
      location: options.location ?? 0,
      distance: options.distance ?? 100,
      isCaseSensitive: options.isCaseSensitive ?? false,
    })
  }, [data, options.keys, options.threshold, options.includeScore, options.includeMatches, 
      options.shouldSort, options.findAllMatches, options.minMatchCharLength, 
      options.location, options.distance, options.isCaseSensitive])

  // Get filtered results
  const results = useMemo(() => {
    if (!fuse) return []

    const query = searchQuery.trim()
    if (query === '') {
      return data
    }

    return fuse.search(query).map(result => result.item)
  }, [fuse, searchQuery, data])

  // Get highlighted results (for display)
  const highlightedResults = useMemo(() => {
    if (!fuse) return results

    const query = searchQuery.trim()
    if (query === '') {
      return results
    }

    const searchResults = fuse.search(query)
    return searchResults.map(result => ({
      item: result.item,
      matches: result.matches || [],
      score: result.score || null
    }))
  }, [fuse, searchQuery, data])

  // Reset search
  const resetSearch = useCallback(() => {
    setSearchQuery('')
  }, [])

  // Perform search manually
  const performSearch = useCallback((query: string) => {
    setSearchQuery(query)
  }, [])

  // Check if search is active
  const isSearchActive = searchQuery.trim().length > 0

  // Get total count and filtered count
  const count = useMemo(() => ({
    total: data.length,
    filtered: results.length
  }), [data.length, results.length])

  return {
    // State
    searchQuery,
    
    // Results
    results,
    highlightedResults,
    
    // Actions
    performSearch,
    resetSearch,
    setSearchQuery: (query: string) => setSearchQuery(query),
    
    // Status
    isSearchActive,
    count,
    
    // Configuration
    fuse,
    options
  }
}