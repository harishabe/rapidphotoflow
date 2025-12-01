import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Step } from "react-joyride";

interface TourGuideContextType {
  run: boolean;
  steps: Step[];
  setRun: (run: boolean) => void;
  setSteps: (steps: Step[]) => void;
  startTour: () => void;
  stopTour: () => void;
  resetTour: () => void;
  hasSeenTour: boolean;
}

const TourGuideContext = createContext<TourGuideContextType | undefined>(undefined);

const TOUR_STORAGE_KEY = "rapidphotoflow_tour_completed";

export const TourGuideProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [run, setRun] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [hasSeenTour, setHasSeenTour] = useState(false);

  // Check if user has seen the tour
  useEffect(() => {
    const tourCompleted = localStorage.getItem(TOUR_STORAGE_KEY);
    setHasSeenTour(tourCompleted === "true");
  }, []);

  const startTour = useCallback(() => {
    // Ensure steps are set before starting tour
    // Small delay to ensure DOM and steps are ready
    setTimeout(() => {
      setRun(true);
    }, 100);
  }, []);

  const stopTour = useCallback(() => {
    setRun(false);
    localStorage.setItem(TOUR_STORAGE_KEY, "true");
    setHasSeenTour(true);
  }, []);

  const resetTour = useCallback(() => {
    localStorage.removeItem(TOUR_STORAGE_KEY);
    setHasSeenTour(false);
    setRun(false);
  }, []);

  return (
    <TourGuideContext.Provider
      value={{
        run,
        steps,
        setRun,
        setSteps,
        startTour,
        stopTour,
        resetTour,
        hasSeenTour,
      }}
    >
      {children}
    </TourGuideContext.Provider>
  );
};

export const useTourGuide = () => {
  const context = useContext(TourGuideContext);
  if (context === undefined) {
    throw new Error("useTourGuide must be used within a TourGuideProvider");
  }
  return context;
};

