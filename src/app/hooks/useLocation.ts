


import { useEffect, useState } from 'react';
import { getUserLocale } from '~/server/locale'
import { type Locale, defaultLocale } from '~/i18n/config';
export const useLocation = () => {

    // 1. 为异步获取的 language 创建 state
    const [language, setLanguage] = useState<Locale>(defaultLocale);

    // 2. 使用 useEffect 在组件挂载时获取 locale
    useEffect(() => {
        const fetchLocale = async () => {
            try {
                const locale = await getUserLocale(); // 调用你的 Promise 函数
                setLanguage(locale); // 3. 更新 state
            } catch (error) {
                console.error("Failed to get user locale:", error);
                setLanguage("en"); // 出错时可以设置一个默认值
            }
        };

        fetchLocale();
    }, []);

    return {
        language
    }
}