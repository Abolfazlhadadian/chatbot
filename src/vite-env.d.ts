/**
 * @fileoverview Environment configuration file for WebSocket URL
 * @author Electro Kavir Development Team
 */

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WS_URL: string;
  readonly VITE_API_URL: string;
  // Add more environment variables here
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}