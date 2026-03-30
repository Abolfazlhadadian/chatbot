import React from "react";

export const SendIcon: React.FC<{ color?: string; size?: number }> = ({ color = "#8E8EA0", size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 2L9 11" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18 2L12 18L9 11L2 8L18 2Z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlusIcon: React.FC<{ color?: string; size?: number }> = ({ color = "#fff", size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <line x1="6" y1="1" x2="6" y2="11" stroke={color} strokeWidth="2" />
    <line x1="1" y1="6" x2="11" y2="6" stroke={color} strokeWidth="2" />
  </svg>
);

export const LogoutIcon: React.FC<{ color?: string; size?: number }> = ({ color = "#fff", size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2H3C2.44772 2 2 2.44772 2 3V13C2 13.5523 2.44772 14 3 14H6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <path d="M11 5L14 8L11 11" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 8H6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const SuggestionIcon: React.FC<{ color?: string; size?: number }> = ({ color = "#ECECF1", size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 2L10 18" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    <path d="M2 10L18 10" stroke={color} strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

export const TrashIcon = ({ size = 24, color = "#C1C2C5" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="5" y="7" width="14" height="12" rx="2" stroke={color} strokeWidth="2"/>
    <path d="M3 7h18" stroke={color} strokeWidth="2"/>
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke={color} strokeWidth="2"/>
    <path d="M10 11v4" stroke={color} strokeWidth="2"/>
    <path d="M14 11v4" stroke={color} strokeWidth="2"/>
  </svg>
);

export const MessageIcon = ({ size = 24, color = "#C1C2C5" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="4" width="18" height="14" rx="4" stroke={color} strokeWidth="2"/>
    <path d="M7 18v2a1 1 0 0 0 1.447.894L12 20l3.553.894A1 1 0 0 0 17 20v-2" stroke={color} strokeWidth="2"/>
  </svg>
);
