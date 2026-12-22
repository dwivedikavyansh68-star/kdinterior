"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { LanguageProvider } from "./LanguageContext";
import { MoodBoardProvider } from "./MoodBoardContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <MoodBoardProvider>{children}</MoodBoardProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}
