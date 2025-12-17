/**
 * Caesar Cipher Service
 */
export class CaesarCipher {
    private shift: number;

    constructor(shift: number = 3) {
        this.shift = ((shift % 26) + 26) % 26; // Normalize shift
    }

    /**
     * Encrypt plaintext using Caesar cipher
     */
    encrypt(plaintext: string): string {
        return this.transform(plaintext, this.shift);
    }

    /**
     * Decrypt ciphertext using Caesar cipher
     */
    decrypt(ciphertext: string): string {
        return this.transform(ciphertext, -this.shift);
    }

    private transform(text: string, shift: number): string {
        return text
            .split('')
            .map((char) => {
                if (char >= 'A' && char <= 'Z') {
                    const code = char.charCodeAt(0) - 'A'.charCodeAt(0);
                    const shifted = ((code + shift) % 26 + 26) % 26;
                    return String.fromCharCode(shifted + 'A'.charCodeAt(0));
                } else if (char >= 'a' && char <= 'z') {
                    const code = char.charCodeAt(0) - 'a'.charCodeAt(0);
                    const shifted = ((code + shift) % 26 + 26) % 26;
                    return String.fromCharCode(shifted + 'a'.charCodeAt(0));
                }
                return char;
            })
            .join('');
    }
}

export default CaesarCipher;
