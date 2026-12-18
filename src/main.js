import { createApp } from 'vue';
import App from './App.vue';
import Art from './Art.vue';
import SvgIcon from './components/SvgIcon.vue';
import ButtonIcon from './components/ButtonIcon.vue';
import ButtonTwoTone from './components/ButtonTwoTone.vue';
import ArtistsInLine from './components/ArtistsInLine.vue';
import CoverRow from './components/CoverRow.vue';
import TrackList from './components/TrackList.vue';
import { router } from './router';
import icon from './logo.svg?inline';
import './style.css';

const app = createApp(App);
for (const [name, component] of Object.entries({
  SvgIcon,
  Art,
  ButtonIcon,
  ButtonTwoTone,
  ArtistsInLine,
  CoverRow,
  TrackList,
}))
  app.component(name, component);
app.use(router);
app.mount('#app');
const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = icon;
document.head.append(favicon);
if (navigator.userAgent.includes('Electron/'))
  document.documentElement.classList.add('desktop');
