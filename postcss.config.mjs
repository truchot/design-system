import tailwindcss from '@tailwindcss/postcss';
import smoothCorners from './src/css/smooth-corners.cjs';

// Storybook : la même chaîne que celle conseillée aux applications (voir README).
export default { plugins: [tailwindcss(), smoothCorners()] };
