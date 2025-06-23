import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


/**
 * 一个用于ID混淆的简单对称加密/解密工具。
 * 警告：此方法用于混淆，不提供高强度加密，请勿用于密码等敏感数据。
 */
class SimpleCipher {
  private secretKey: string;

  /**
   * @param secretKey 用于加密和解密的密钥
   */
  constructor(secretKey: string) {
    if (!secretKey) {
      throw new Error('A secret key is required.');
    }
    this.secretKey = secretKey;
  }

  /**
   * 对字符串进行XOR运算
   * @param str 原始字符串
   * @returns 运算后的字符串
   */
  private xor(str: string): string {
    let result = '';
    const keyLen = this.secretKey.length;

    for (let i = 0; i < str.length; i++) {
      // 使用密钥循环对每个字符进行XOR操作
      const charCode = str.charCodeAt(i) ^ this.secretKey.charCodeAt(i % keyLen);
      result += String.fromCharCode(charCode);
    }
    return result;
  }

  /**
   * 加密（混淆）一个字符串ID
   * @param id 要加密的原始ID
   * @returns 加密并用base64url编码后的字符串
   */
  public encrypt(id: string): string {
    const xoredStr = this.xor(id);
    // 使用 base64url 编码，使其在URL中安全，避免了 '+' 和 '/'
    return Buffer.from(xoredStr, 'utf8').toString('base64url');
  }

  /**
   * 解密一个字符串ID
   * @param encryptedId 加密后的ID
   * @returns 解密后的原始ID
   */
  public decrypt(encryptedId: string): string {
    const buffer = Buffer.from(encryptedId, 'base64url');
    const xoredStr = buffer.toString('utf8');
    return this.xor(xoredStr);
  }
}


export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((date.getTime() - now.getTime()) / 1000);

  // const rtf = new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' });
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

  const diffInMinutes = Math.round(diffInSeconds / 60);
  if (Math.abs(diffInMinutes) < 60) {
    return rtf.format(diffInMinutes, 'minute');
  }

  const diffInHours = Math.round(diffInSeconds / 3600);
  if (Math.abs(diffInHours) < 24) {
    return rtf.format(diffInHours, 'hour');
  }

  const diffInDays = Math.round(diffInSeconds / 86400);
  if (Math.abs(diffInDays) < 30) {
    return rtf.format(diffInDays, 'day');
  }

  const diffInMonths = Math.round(diffInSeconds / 2592000); // 30 days
  if (Math.abs(diffInMonths) < 12) {
    return rtf.format(diffInMonths, 'month');
  }

  const diffInYears = Math.round(diffInSeconds / 31536000); // 365 days
  return rtf.format(diffInYears, 'year');
}


const cipherInstance = new SimpleCipher(process.env.CIPHER_SECRET || 'default-secret');
// 导出实例
export { cipherInstance as simpleCipher };