/*
 * A página inicial do fórum é a rota que responde em `/`: o core dá esse
 * caminho, ao montar, à página escolhida no admin (`default_route`).
 */
import app from 'flarum/forum/app';

/** O nome da rota da página inicial (`index` é a lista de discussões). */
export function homeRouteName(): string {
  const routes = app.routes as Record<string, { path?: string }>;

  return Object.keys(routes).find((name) => routes[name]?.path === '/') || 'index';
}
