"use client";

import { useState, useMemo, useCallback } from "react";

/**
 * Custom hook to filter health records by RecordType, Institution, and title/summary search.
 * Demonstrates: useState, useMemo, useCallback, lifting state up.
 */
export function useRecordFilters(records = []) {
  const [selectedType, setSelectedType] = useState("ALL");
  const [selectedInstitution, setSelectedInstitution] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const institutions = useMemo(() => {
    const names = new Set();
    records.forEach((r) => {
      if (r?.institution?.name) names.add(r.institution.name);
    });
    return Array.from(names);
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      if (selectedType !== "ALL" && rec.type !== selectedType) {
        return false;
      }
      if (
        selectedInstitution !== "ALL" &&
        rec.institution?.name !== selectedInstitution
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const titleMatch = rec.title?.toLowerCase().includes(query);
        const summaryMatch = rec.summary?.toLowerCase().includes(query);
        if (!titleMatch && !summaryMatch) return false;
      }
      return true;
    });
  }, [records, selectedType, selectedInstitution, searchQuery]);

  const resetFilters = useCallback(() => {
    setSelectedType("ALL");
    setSelectedInstitution("ALL");
    setSearchQuery("");
  }, []);

  return {
    selectedType,
    setSelectedType,
    selectedInstitution,
    setSelectedInstitution,
    searchQuery,
    setSearchQuery,
    institutions,
    filteredRecords,
    resetFilters,
    totalCount: records.length,
    filteredCount: filteredRecords.length,
  };
}
