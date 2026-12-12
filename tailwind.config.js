/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary palette from design
        'primary': '#038B86',        // Teal - Primary action color
        'primary-dark': '#027570',   // Darker teal for hover states
        'primary-light': '#04A39D',  // Lighter teal
        
        // Grayscale palette
        'dark-bg': '#343541',        // Main dark background
        'dark-panel': '#40414E',     // Panel/card background
        'medium-gray': '#686868',    // Secondary text, borders
        'light-gray': '#E0E0E0',     // Light text, disabled states
        'white': '#FFFFFF',          // Primary text
        'black': '#000000',          // Pure black for contrast
        
        // Semantic colors
        'app-bg': '#40414E',
        'modal-bg': '#343541',
        'input-bg': '#40414E',
        'border-color': '#686868',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #038B86 0%, #027570 100%)',
      },
      boxShadow: {
        'modal': '0 20px 60px rgba(0, 0, 0, 0.4)',
        'card': '0 4px 12px rgba(0, 0, 0, 0.15)',
      },
    },
  },
  plugins: [],
}
