/**
 * Vigenere Cipher Service
 * Mirrors the Flask VigenereCipher class
 */
export class VigenereCipher {
    private key: string;

    constructor(key: string) {
        this.key = key.toUpperCase();
    }

    /**
     * Encrypt plaintext using Vigenere cipher
     */
    encrypt(plaintext: string): string {
        const text = plaintext.toUpperCase();
        const keyLen = this.key.length;
        let ciphertext = '';
        let keyIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (char >= 'A' && char <= 'Z') {
                const keyChar = this.key[keyIndex % keyLen];
                const keyShift = keyChar.charCodeAt(0) - 'A'.charCodeAt(0);
                const charCode = char.charCodeAt(0) - 'A'.charCodeAt(0);
                const encryptedChar = String.fromCharCode(
                    ((charCode + keyShift) % 26) + 'A'.charCodeAt(0)
                );
                ciphertext += encryptedChar;
                keyIndex++;
            } else {
                ciphertext += char;
            }
        }

        return ciphertext;
    }

    /**
     * Decrypt ciphertext using Vigenere cipher
     */
    decrypt(ciphertext: string): string {
        const text = ciphertext.toUpperCase();
        const keyLen = this.key.length;
        let plaintext = '';
        let keyIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            if (char >= 'A' && char <= 'Z') {
                const keyChar = this.key[keyIndex % keyLen];
                const keyShift = keyChar.charCodeAt(0) - 'A'.charCodeAt(0);
                const charCode = char.charCodeAt(0) - 'A'.charCodeAt(0);
                const decryptedChar = String.fromCharCode(
                    ((charCode - keyShift + 26) % 26) + 'A'.charCodeAt(0)
                );
                plaintext += decryptedChar;
                keyIndex++;
            } else {
                plaintext += char;
            }
        }

        return plaintext;
    }
}

export default VigenereCipher;
