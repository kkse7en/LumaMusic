import { createRouter, createWebHashHistory } from 'vue-router';
import Home from './views/home.vue';
import Explore from './views/explore.vue';
import Library from './views/library.vue';
import Search from './views/search.vue';
import Detail from './views/detail.vue';
import Artist from './views/artist.vue';
import Daily from './views/dailyTracks.vue';
import Settings from './views/settings.vue';
import Coverflow from './views/coverflow.vue';
import { ui } from './state';
export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/explore', name: 'explore', component: Explore },
    { path: '/library/:tab?', name: 'library', component: Library },
    { path: '/search', name: 'search', component: Search },
    { path: '/playlist/:id', name: 'playlist', component: Detail },
    { path: '/album/:id', name: 'album', component: Detail },
    { path: '/artist/:id', name: 'artist', component: Artist },
    { path: '/daily/songs', name: 'dailySongs', component: Daily },
    { path: '/settings/:tab?', name: 'settings', component: Settings },
    { path: '/coverflow/:tab?', name: 'coverflow', component: Coverflow },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});
router.afterEach((to, from, failure) => {
  if (failure && to.fullPath === from.fullPath) {
    ui.stage = '';
    return;
  }
  if (failure) return;
  ui.stage = '';
  ui.dialog = '';
  ui.menu = null;
  ui.back = !!history.state?.back;
  ui.forward = !!history.state?.forward;
});
