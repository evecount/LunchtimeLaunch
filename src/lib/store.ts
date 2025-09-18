'use client';
import { useState, useEffect, useCallback } from 'react';
import type { LeanCanvasData } from '@/lib/types';
import { LEAN_CANVAS_SECTIONS } from '@/lib/constants';

const LOCAL_STORAGE_KEY = 'canvasPilotData';

const getInitialData = (): LeanCanvasData => {
  return LEAN_CANVAS_SECTIONS.reduce((acc, section) => {
    acc[section.id] = '';
    return acc;
  }, {} as LeanCanvasData);
};

export function useLeanCanvasStore() {
  const [data, setData] = useState<LeanCanvasData>(getInitialData());
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    try {
      const storedData = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (storedData) {
        // Ensure all keys from constants are present in the loaded data
        const parsedData = JSON.parse(storedData);
        const initialData = getInitialData();
        const mergedData = { ...initialData, ...parsedData };
        setData(mergedData);
      }
    } catch (error) {
      console.error('Failed to parse data from localStorage', error);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (isInitialized) {
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
      } catch (error) {
        console.error('Failed to save data to localStorage', error);
      }
    }
  }, [data, isInitialized]);

  const updateField = useCallback((field: keyof LeanCanvasData, value: string) => {
    setData(prevData => ({
      ...prevData,
      [field]: value,
    }));
  }, []);

  return { data, updateField, isInitialized };
}
