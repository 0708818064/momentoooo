/**
 * AES Encryption Service
 * Mirrors the Flask AESCipher class
 */
import crypto from 'crypto';

export class AESCipher {
    private key: Buffer;

    constructor(key: string | Buffer) {
        // Ensure key is 16, 24, or 32 bytes for AES
        if (typeof key === 'string') {
            this.key = Buffer.from(key.padEnd(16, '0').slice(0, 16), 'utf-8');
        } else {
            this.key = key;
        }
    }

    /**
     * Encrypt data using AES-256-CFB
     * Returns base64 encoded string: IV + ciphertext
     */
    encrypt(data: string): string {
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-128-cfb8', this.key, iv);

        const encrypted = Buffer.concat([
            cipher.update(data, 'utf-8'),
            cipher.final()
        ]);

        // Concatenate IV + ciphertext and base64 encode
        const result = Buffer.concat([iv, encrypted]);
        return result.toString('base64');
    }

    /**
     * Decrypt base64 encoded data
     */
    decrypt(encryptedData: string): string {
        const data = Buffer.from(encryptedData, 'base64');

        // Extract IV (first 16 bytes) and ciphertext
        const iv = data.subarray(0, 16);
        const ciphertext = data.subarray(16);

        const decipher = crypto.createDecipheriv('aes-128-cfb8', this.key, iv);

        const decrypted = Buffer.concat([
            decipher.update(ciphertext),
            decipher.final()
        ]);

        return decrypted.toString('utf-8');
    }

    /**
     * Generate a random AES key
     */
    static generateKey(length: number = 16): string {
        return crypto.randomBytes(length).toString('hex').slice(0, length);
    }
}

export default AESCipher;
