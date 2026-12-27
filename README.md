# Antarctic

Пиксельная стратегия: строишь крепость, нанимаешь бойцов, обманываешь врага и рушишь его цитадель. Против бота, вдвоём на одном устройстве и по сети.

- `game/`: сама игра. `engine.js` правила и бой, `art.js` спрайты, `ui.js` экраны, `net.js` сеть.
- `server/worker.js`, `wrangler.jsonc`: сервер для Cloudflare Workers. Он раздаёт игру и соединяет игроков.
- `android/`, `desktop/`: оболочки для APK и Windows.
- `server.txt`: адрес сервера для APK и exe, например `https://antarctic.mrcru96.workers.dev`.

Собрать страницу: `node build.js`, результат в `dist/index.html`.
Проверить баланс: `node game/sim.js match 40` (ещё `heroes`, `units`).
APK и exe собираются сами после каждого изменения в `main`: вкладка Actions, последний запуск, раздел Artifacts.

`android/test.keystore` годится только для пробных сборок. Для Play Маркета нужен отдельный ключ вне репозитория.
