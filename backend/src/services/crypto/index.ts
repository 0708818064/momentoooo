/**
 * Crypto Services Index
 * Export all encryption/decryption utilities
 */
export { AESCipher } from './aes';
export { RSAManager } from './rsa';
export { VigenereCipher } from './vigenere';
export { CaesarCipher } from './caesar';

import crypto from 'crypto';

/**
 * XOR Cipher utility
 */
export function xorEncrypt(data: string, key: Buffer): string {
    const dataBuffer = Buffer.from(data, 'utf-8');
    const keyLen = key.length;
    const result = Buffer.alloc(dataBuffer.length);

    for (let i = 0; i < dataBuffer.length; i++) {
        result[i] = dataBuffer[i] ^ key[i % keyLen];
    }

    return result.toString('base64');
}

export function xorDecrypt(encryptedData: string, key: Buffer): string {
    const dataBuffer = Buffer.from(encryptedData, 'base64');
    const keyLen = key.length;
    const result = Buffer.alloc(dataBuffer.length);

    for (let i = 0; i < dataBuffer.length; i++) {
        result[i] = dataBuffer[i] ^ key[i % keyLen];
    }

    return result.toString('utf-8');
}

/**
 * Hash utilities
 */
export function hashMD5(data: string): string {
    return crypto.createHash('md5').update(data).digest('hex');
}

export function hashSHA256(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
}

export function hashSHA512(data: string): string {
    return crypto.createHash('sha512').update(data).digest('hex');
}

/**
 * Generate random key
 */
export function generateRandomKey(length: number): Buffer {
    return crypto.randomBytes(length);
}
