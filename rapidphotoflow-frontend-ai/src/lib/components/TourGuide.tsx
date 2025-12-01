import { useEffect } from "react";
import Joyride, { CallBackProps, STATUS, EVENTS, Step } from "react-joyride";
import { useTourGuide } from "../contexts/TourGuideContext";
import { useLocation } from "react-router-dom";

export function TourGuide() {
  const { run, steps, setRun, stopTour, hasSeenTour, setSteps, startTour } = useTourGuide();
  const location = useLocation();

  // Define tour steps based on current route
  useEffect(() => {
    const routeSteps: Record<string, Step[]> = {
      "/login": [
        {
          target: '[data-tour="login-welcome"]',
          content: "Welcome to RapidPhotoFlow! Sign in to access your photo collection and start organizing your memories with AI.",
          placement: "bottom",
          disableBeacon: true,
        },
        {
          target: '[data-tour="login-form"]',
          content: "Enter your email and password to sign in. You can use the demo credentials below to try the platform.",
          placement: "top",
        },
        {
          target: '[data-tour="login-demo-credentials"]',
          content: "Use these demo credentials to quickly test the platform. Admin account has full access, while User account has standard permissions.",
          placement: "top",
        },
        {
          target: '[data-tour="login-tour-button"]',
          content: "Click 'Take a Tour' to start an interactive guide that will show you all the features of RapidPhotoFlow.",
          placement: "top",
        },
      ],
      "/signup": [
        {
          target: '[data-tour="signup-welcome"]',
          content: "Create your RapidPhotoFlow account to start organizing your photos with AI-powered classification and management.",
          placement: "bottom",
          disableBeacon: true,
        },
        {
          target: '[data-tour="signup-form"]',
          content: "Fill in your details to create an account. All fields are required, and your password must be at least 8 characters long.",
          placement: "top",
        },
        {
          target: '[data-tour="signup-submit-button"]',
          content: "Click 'Create Account' to register. After successful registration, you'll be redirected to the login page.",
          placement: "top",
        },
        {
          target: '[data-tour="signup-login-link"]',
          content: "Already have an account? Click here to sign in instead.",
          placement: "top",
        },
        {
          target: '[data-tour="signup-tour-button"]',
          content: "Click 'Take a Tour' to start an interactive guide that will show you all the features of RapidPhotoFlow.",
          placement: "top",
        },
      ],
      "/dashboard": [
        {
          target: '[data-tour="dashboard-overview"]',
          content: "Welcome to your Dashboard! Here you can see an overview of your photo statistics and recent activity.",
          placement: "bottom",
          disableBeacon: true,
        },
        {
          target: '[data-tour="navigation"]',
          content: "Use the navigation menu to access different sections: Upload, Gallery, and AI Modify.",
          placement: "bottom",
        },
        {
          target: '[data-tour="profile-menu"]',
          content: "Click on your profile to access your account settings and sign out.",
          placement: "left",
        },
      ],
      "/upload": [
        {
          target: '[data-tour="upload-dropzone"]',
          content: "Drag and drop your images here or click to browse. You can upload up to 1000 images at once!",
          placement: "top",
          disableBeacon: true,
        },
        {
          target: '[data-tour="uploaded-photos"]',
          content: "View your recently uploaded photos here. Click 'View More Photos' to see all your images in the gallery.",
          placement: "left",
        },
        {
          target: '[data-tour="upload-info"]',
          content: "Click the info icon to learn more about supported formats and upload tips.",
          placement: "bottom",
        },
      ],
      "/gallery": [
        {
          target: '[data-tour="gallery-filters"]',
          content: "Use filters to find specific photos by status, date, or search terms.",
          placement: "bottom",
          disableBeacon: true,
        },
        {
          target: '[data-tour="gallery-grid"]',
          content: "Browse all your photos in a beautiful grid layout. Click on any photo to view details.",
          placement: "top",
        },
      ],
      "/classify": [
        {
          target: '[data-tour="classify-upload"]',
          content: "Upload photos here to classify them using AI. The system will automatically categorize your images.",
          placement: "top",
          disableBeacon: true,
        },
        {
          target: '[data-tour="classify-results"]',
          content: "View classification results and see how your photos are organized by category.",
          placement: "bottom",
        },
      ],
      "/ai-modify": [
        {
          target: '[data-tour="ai-modify-stats"]',
          content: "See statistics about your AI-classified photos, including confidence scores and processing times.",
          placement: "bottom",
          disableBeacon: true,
        },
        {
          target: '[data-tour="ai-modify-categories"]',
          content: "Click on any category folder to view photos organized by AI classification.",
          placement: "top",
        },
      ],
    };

    const currentSteps = routeSteps[location.pathname] || [];
    setSteps(currentSteps);

    // Check if tour should start from query parameter
    const searchParams = new URLSearchParams(location.search);
    const shouldStartTour = searchParams.get("startTour") === "true";

    // Public routes where tour can auto-start
    const publicTourRoutes = ["/login", "/signup"];
    const isPublicTourRoute = publicTourRoutes.includes(location.pathname);
    
    // Protected routes (require authentication)
    const protectedRoutes = ["/dashboard", "/upload", "/gallery", "/classify", "/ai-modify"];
    const isProtectedRoute = protectedRoutes.includes(location.pathname);

    // Auto-start tour in these cases:
    // 1. When startTour=true query parameter is present
    // 2. On first visit to login/signup pages (if tour hasn't been seen)
    // 3. On first visit to protected routes (if tour hasn't been seen)
    if (
      currentSteps.length > 0 && 
      (
        shouldStartTour || 
        (!hasSeenTour && (isPublicTourRoute || isProtectedRoute))
      )
    ) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(() => {
        setRun(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [location.pathname, location.search, hasSeenTour, setSteps, setRun]);

  // Handle manual tour start - if run is true but no steps, wait briefly for steps to load
  useEffect(() => {
    if (run && steps.length === 0) {
      // If tour is manually started but steps aren't ready yet, wait a bit
      const timer = setTimeout(() => {
        // If still no steps after waiting, stop the tour
        // Steps should be set by the main useEffect above
        if (steps.length === 0) {
          setRun(false);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [run, steps.length, setRun]);

  const handleJoyrideCallback = (data: CallBackProps) => {
    const { status, type } = data;

    if (status === STATUS.FINISHED || status === STATUS.SKIPPED) {
      stopTour();
    }

    if (type === EVENTS.STEP_AFTER || type === EVENTS.TARGET_NOT_FOUND) {
      // Handle step navigation
    }
  };

  if (steps.length === 0) {
    return null;
  }

  return (
    <Joyride
      steps={steps}
      run={run}
      continuous
      showProgress
      showSkipButton
      callback={handleJoyrideCallback}
      styles={{
        options: {
          primaryColor: "#7c3aed", // violet-600
          zIndex: 10000,
        },
        tooltip: {
          borderRadius: "8px",
        },
        buttonNext: {
          backgroundColor: "#7c3aed",
          borderRadius: "6px",
          padding: "8px 16px",
        },
        buttonBack: {
          color: "#6b7280",
          marginRight: "8px",
        },
        buttonSkip: {
          color: "#6b7280",
        },
      }}
      locale={{
        back: "Back",
        close: "Close",
        last: "Finish",
        next: "Next",
        skip: "Skip Tour",
      }}
    />
  );
}

