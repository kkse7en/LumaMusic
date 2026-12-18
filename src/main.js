import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
createApp(App).mount('#app');
import icon from './logo.svg?inline';
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = icon;
document.head.append(favicon);
if (navigator.userAgent.includes('Electron/'))
  document.documentElement.classList.add('desktop');
