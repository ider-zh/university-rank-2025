'use client'; // This directive is crucial for client-side rendering

import { AnimatePresence, motion } from "framer-motion";

import React from 'react'; // Import React for component definition

interface AnimatedLayoutProps {
  children: React.ReactNode;
}

const AnimatedLayout: React.FC<AnimatedLayoutProps> = ({ children }) => {


  return (
    <AnimatePresence mode="wait" >
      <motion.main
        key="main-content" // Ensure key is unique per page/content for proper exit animations
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-grow mx-auto w-full fade-in"
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
};

export default AnimatedLayout;