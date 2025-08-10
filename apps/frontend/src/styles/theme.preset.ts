import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

const CoopainPreset = definePreset(Aura, {
  semantic: {
    //MAIN COLOR
    // primary: {
    //   '50': '#fdf4ff',
    //   '100': '#fae8ff',
    //   '200': '#f3d4fe',
    //   '300': '#e94ac5', // 🎯 Plus doux qu'avant !
    //   '400': '#dc20bc', // Votre couleur
    //   '500': '#d01bb4', // Très proche pour hover subtil
    //   '600': '#b818a0',
    //   '700': '#9a1689',
    //   '800': '#7d1471',
    //   '900': '#60125a',
    //   '950': '#3b0764',
    // },
    // primary: {
    //   '50': '#eef2ff',
    //   '100': '#e0e7ff',
    //   '200': '#c7d2fe',
    //   '300': '#6366f1', // 🔥 Très proche du 400 pour dark mode hover
    //   '400': '#4f46e5', // BASE
    //   '500': '#4338ca', // Hover en light mode
    //   '600': '#3730a3',
    //   '700': '#312e81',
    //   '800': '#1e1b4b',
    //   '900': '#1e3a8a',
    //   '950': '#0f0f23',
    // },
    primary: {
      '50': '#f3f0ff',
      '100': '#ebe5ff',
      '200': '#d9ccff',
      '300': '#8b5aff', // 🔥 Encore plus proche du 400
      '400': '#7132ff', // BASE
      '500': '#6a2eef', // 🔥 Très proche pour hover subtil
      '600': '#5d25d6',
      '700': '#501fbe',
      '800': '#431aa5',
      '900': '#36158c',
      '950': '#1f0a4d',
    },
  },
});

export default CoopainPreset;
