/**
 * RSA Encryption Service
 * Mirrors the Flask RSAManager class
 */
import forge from 'node-forge';

export class RSAManager {
    private privateKey: forge.pki.rsa.PrivateKey;
    private publicKey: forge.pki.rsa.PublicKey;

    constructor(keySize: number = 2048) {
        // Generate RSA key pair
        const keypair = forge.pki.rsa.generateKeyPair({ bits: keySize, e: 0x10001 });
        this.privateKey = keypair.privateKey;
        this.publicKey = keypair.publicKey;
    }

    /**
     * Get public key in PEM format
     */
    getPublicKeyPem(): string {
        return forge.pki.publicKeyToPem(this.publicKey);
    }

    /**
     * Get private key in PEM format
     */
    getPrivateKeyPem(): string {
        return forge.pki.privateKeyToPem(this.privateKey);
    }

    /**
     * Encrypt data with public key (OAEP padding)
     * Returns base64 encoded ciphertext
     */
    encrypt(data: string | Buffer, publicKeyPem?: string): string {
        const pubKey = publicKeyPem
            ? forge.pki.publicKeyFromPem(publicKeyPem)
            : this.publicKey;

        const dataStr = typeof data === 'string' ? data : data.toString('utf-8');

        const encrypted = pubKey.encrypt(dataStr, 'RSA-OAEP', {
            md: forge.md.sha256.create(),
            mgf1: {
                md: forge.md.sha256.create()
            }
        });

        return forge.util.encode64(encrypted);
    }

    /**
     * Decrypt data with private key
     */
    decrypt(encryptedData: string): string {
        const ciphertext = forge.util.decode64(encryptedData);

        const decrypted = this.privateKey.decrypt(ciphertext, 'RSA-OAEP', {
            md: forge.md.sha256.create(),
            mgf1: {
                md: forge.md.sha256.create()
            }
        });

        return decrypted;
    }
}

export default RSAManager;
