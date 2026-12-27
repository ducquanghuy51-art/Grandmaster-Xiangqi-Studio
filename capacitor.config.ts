import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ducquanghuy51.grandmasterxiangqistudio',
  appName: 'Grandmaster Xiangqi Studio',
  webDir: 'dist',
  backgroundColor: '#102D29',
  plugins: {
    SystemBars: { style: 'DARK', insetsHandling: 'css', initialViewportFitValueHint: 'cover' },
  },
};
export default config;
