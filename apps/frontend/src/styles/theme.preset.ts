import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const CoopainPreset = definePreset(Aura, {
  semantic: {
    primary: {
      '50': '#f3f0ff',
      '100': '#ebe5ff',
      '200': '#d9ccff',
      '300': '#8b5aff', // Hover dark mode
      '400': '#7132ff', // BASE
      '500': '#6a2eef', // Hover light mode
      '600': '#5d25d6',
      '700': '#501fbe',
      '800': '#431aa5',
      '900': '#36158c',
      '950': '#1f0a4d',
    },
  },
});

export default CoopainPreset;
