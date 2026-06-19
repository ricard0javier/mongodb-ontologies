/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        mongodb: {
          // Official MongoDB Brand Colors
          black: '#001E2B',
          'dark-blue': '#061621',
          'darker-blue': '#001E2B',
          'dark-green': '#00684A',
          'fainted-green': '#E9FF99',
          'light-green': '#00ED64',
          'bright-green': '#B1FF05',
          'light-white': '#B8C4C2',
          white: '#FFFFFF',

          // Organized by use case for backwards compatibility
          green: {
            DEFAULT: '#00ED64', // light-green
            dark: '#00684A', // dark-green
            light: '#E9FF99', // fainted-green
            bright: '#B1FF05', // bright-green
            50: '#F0FDF9',
            100: '#E9FF99', // fainted-green
            200: '#C7F9EF',
            300: '#00ED64', // light-green
            400: '#00BA52',
            500: '#00A944',
            600: '#00684A', // dark-green
            700: '#00513C',
            800: '#023430',
            900: '#001E2B', // black
          },
          slate: {
            DEFAULT: '#001E2B', // black
            light: '#B8C4C2', // light-white
            lighter: '#42494F',
            lightest: '#889397',
            50: '#F8FAFB',
            100: '#E8EDEE',
            200: '#B8C4C2', // light-white
            300: '#889397',
            400: '#5C6C75',
            500: '#42494F',
            600: '#21313C',
            700: '#001E2B', // black
            800: '#061621', // dark-blue
            900: '#061621', // dark-blue
          },
        },
      },
      fontFamily: {
        sans: ['EuclidCircularA-Regular-WebXL', 'Euclid Circular A', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['SourceCodePro-Regular', 'Source Code Pro', 'Monaco', 'Consolas', 'monospace'],
        serif: ['MongoDBValueSerif-Regular', 'Georgia', 'serif'],
      },
      boxShadow: {
        'mongodb': '0 4px 12px rgba(0, 30, 43, 0.08)',
        'mongodb-lg': '0 12px 24px rgba(0, 30, 43, 0.12)',
        'mongodb-hover': '0 8px 16px rgba(0, 30, 43, 0.12)',
      },
    },
  },
  plugins: [],
}
