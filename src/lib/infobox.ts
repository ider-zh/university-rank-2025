import * as _ from 'radashi'
/**
 * 检查文本是否包含黑名单中的任何子字符串（大小写不敏感）
 * 使用 Array.prototype.some() 方法
 * @param text 要检查的原始文本
 * @param blacklist 黑名单词汇数组
 * @returns 如果包含黑名单词汇，则返回 true；否则返回 false
 */
export function containsBlacklistedSubString(text: string, blacklist: string[]): boolean {
    const lowercasedText = text.toLowerCase();

    // .some() 会遍历数组，一旦回调函数返回 true，它就会立即停止并返回 true
    // 如果遍历完所有元素，回调函数都返回 false，它最终会返回 false
    return blacklist.some(blacklistedWord => {
        const found = lowercasedText.includes(blacklistedWord.toLowerCase());
        if (found) {
            console.log(`匹配到黑名单的词: "${blacklistedWord}"`);
        }
        return found;
    });
}

// Helper to escape special regex characters
function escapeRegExp(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function containsBlacklistedWholeWord(text: string, blacklist: string[]): boolean {
    const lowercasedText = text.toLowerCase();

    return blacklist.some(blacklistedWord => {
        const pattern = new RegExp(`\\b${escapeRegExp(blacklistedWord.toLowerCase())}\\b`, 'i');
        const found = pattern.test(lowercasedText);
        if (found) {
            console.log(`Matched whole-word blacklist: "${blacklistedWord}"`);
        }
        return found;
    });
}

export type ProcessedInfoBox = { key: string; value: string }[];

export function processInfoBox(raw: Record<string, string>): ProcessedInfoBox {
    // 要过滤掉的字段
    const ignoredKeys = Array.from(new Set([
        'image', 'image_size', 'caption', 'signature', 'signature_size', '知名校友', '主要奖项', '中文名', '世界排名',
        'map', 'map_size', 'map_caption', 'alt', 'logo', 'seal', 'color', 'colors',
        'module', 'footnotes', 'free', 'campus', 'pinyin', 'bopomofo',
        'wade', 'jyutping', 'romanization', 'transcriptions', 'theworld', 'theemerging economies', 'website', 'postal',
    ]));

    const ignoredWords = Array.from(new Set([
        'ipa', 'Arwuasia', 'Qsbrics', 'Qsworld', 'Theasia', 'Qsasia', 'Arwuworld', 'Usnwrglobal', 'Thereputation'
    ]));

    const leftPriority = [
        'Former names',
        'Name',
        'President',
        'Provost',
        'Motto',
        'Motto in English',
        'Type', 'Established', 'Founder', 'Academic',
    ];

    const rightPriority = [
        'Students',
        'Undergrad',
        'Undergraduates',
        'Postgraduates',
        'faculty',
        'Academic ttaff',
        'Administrative staff',
        'Location',
        'State',
        'City',
        'Campus',
        'Endowment',
        'Budget',
        'Colors',

    ];

    // Key 别名映射，标准化命名
    const aliasMap: Record<string, string> = {
        dob: 'Date of Birth',
        motto_in_english: 'Motto in English',
        birth_date: 'Date of Birth',
        mottoeng: 'Motto in English',
        birth_place: 'Place of Birth',
        death_date: 'Date of Death',
        death_place: 'Place of Death',
        birth_name: 'Birth Name',
        other_names: 'Other Names',
        nationality: 'Nationality',
        citizenship: 'Citizenship',
        occupation: 'Occupation',
        alma_mater: 'Alma Mater',
        known_for: 'Known For',
        spouse: 'Spouse',
        children: 'Children',
        awards: 'Awards',
        website: 'Website',
        title: 'Title',
        religion: 'Religion',
        education: 'Education',
        employer: 'Employer',
        signature: 'Signature',
        image: 'Image',
        caption: 'Caption',
        era: 'Era',
        genre: 'Genres',
        genres: 'Genres',
        subject: 'Subjects',
        subjects: 'Subjects',
        influences: 'Influences',
        influenced: 'Influenced',
        residence: 'Residence',
        years_active: 'Years Active',
        net_worth: 'Net Worth',
        height: 'Height',
        weight: 'Weight',
    };

    // key 清理函数
    function prettifyKey(key: string): string {
        const normalized = key.trim().toLowerCase().replace(/[\s\-]+/g, '_');
        if (aliasMap[normalized]) return aliasMap[normalized];


        // fallback：格式化 key
        const words = _.capitalize(key)
            .replace(/[_\-]+/g, ' ')
            .replace(/([a-z])([A-Z])/g, '$1 $2')
            .replace(/\s+/g, ' ')
            .trim()
            .split(' ');
        // console.log(words)
        return words
            // .map(word =>
            //     /^[A-Z]{2,}$/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            // )
            // .map(word =>
            //     /^[A-Z]{2,}$/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
            // )
            .join(' ');
    }

    const allItems: ProcessedInfoBox = Object.entries(raw)
        .filter(([key, value]) => {
            const normKey = key.trim().toLowerCase();
            return !containsBlacklistedSubString(normKey, ignoredKeys) &&
                !containsBlacklistedWholeWord(normKey, ignoredWords);
        })
        .map(([key, value]) => ({
            key: prettifyKey(key),
            value: value?.trim() ?? ''
        }));

    const rawMap = new Map<string, string>();
    allItems.forEach(({ key, value }) => rawMap.set(key, value));

    const seen = new Set<string>();

    // 按照 leftPriority 顺序取出字段
    const left: ProcessedInfoBox = leftPriority
        .filter(k => rawMap.has(k) && !seen.has(k))
        .map(k => {
            seen.add(k);
            return { key: k, value: rawMap.get(k)! };
        });

    // 按照 rightPriority 顺序取出字段
    const right: ProcessedInfoBox = rightPriority
        .filter(k => rawMap.has(k) && !seen.has(k))
        .map(k => {
            seen.add(k);
            return { key: k, value: rawMap.get(k)! };
        });

    // 剩下的 other 字段按字母排序，补充进左右列以平衡
    const others: ProcessedInfoBox = Array.from(rawMap.entries())
        .filter(([key]) => !seen.has(key))
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => ({ key, value }));

    for (const item of others) {
        (left.length <= right.length ? left : right).push(item);
    }
    // 交叉合并左右列
    const maxLen = Math.max(left.length, right.length);
    const merged: ProcessedInfoBox = [];

    for (let i = 0; i < maxLen; i++) {
        if (left[i]) merged.push(left[i]!);
        if (right[i]) merged.push(right[i]!);
    }
    console.log("merged", merged)
    return merged;

}
