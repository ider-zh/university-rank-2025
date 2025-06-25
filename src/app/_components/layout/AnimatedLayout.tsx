'use client'; // This directive is crucial for client-side rendering

import { AnimatePresence, motion } from "framer-motion";

import React from 'react'; // Import React for component definition

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
interface AnimatedLayoutProps {
  children: React.ReactNode;
}

const AnimatedLayout: React.FC<AnimatedLayoutProps> = ({ children }) => {
  const locale = useLocale();
  const [key, setKey] = useState(locale); // 使用 locale 作为 key
  const [isTransitioning, setIsTransitioning] = useState(false);



  useEffect(() => {
    // 当 locale 改变时，我们认为切换开始了
    // 但为了让动画在新内容加载后执行，我们利用 key 的变化
    // 当 key 变化时，React 会重新渲染这个组件及其子组件
    if (locale !== key) {
      setIsTransitioning(true); // 可以用来触发 "淡出" (如果需要)
      // 延迟一点时间后更新 key，让新内容有机会渲染
      const timer = setTimeout(() => {
        setKey(locale);
        setIsTransitioning(false); // 新内容已经渲染，可以移除过渡状态
      }, 100); // 这个延迟需要和你动画时长匹配

      return () => clearTimeout(timer);
    }
  }, [locale, key]);

  return (
    <AnimatePresence mode="wait" >
      <motion.main
        key={key} // Ensure key is unique per page/content for proper exit animations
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