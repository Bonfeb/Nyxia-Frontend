//Encryption/Decryption Utilities
import CryptoJS from "crypto-js";

// In a real application, you would securely exchange keys between users
// For this demo, we're using a fixed key. In production, use key exchange protocol.
const SECRET_KEY =
  import.meta.env.REACT_APP_ENCRYPTION_KEY || "default-secret-key-2023";

// Generate a unique key for each chat
export const generateChatKey = (chatId) => {
  return CryptoJS.PBKDF2(SECRET_KEY, chatId, {
    keySize: 256 / 32,
    iterations: 1000,
  }).toString();
};

// Encrypt message with chat-specific key
export const encryptMessage = (message, chatId) => {
  const chatKey = generateChatKey(chatId);
  return CryptoJS.AES.encrypt(message, chatKey).toString();
};

// Decrypt message with chat-specific key
export const decryptMessage = (encryptedMessage, chatId) => {
  try {
    const chatKey = generateChatKey(chatId);
    const bytes = CryptoJS.AES.decrypt(encryptedMessage, chatKey);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);

    if (!decrypted) {
      throw new Error("Decryption failed");
    }

    return decrypted;
  } catch (error) {
    console.error("Decryption error:", error);
    return "Unable to decrypt message";
  }
};

// Generate a hash for message integrity verification
export const generateMessageHash = (message) => {
  return CryptoJS.SHA256(message).toString();
};
