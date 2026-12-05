# RECOVERY* × VSADU

Сайт об экосадах и восстановительном землепользовании. В основе — реальный сад RECOVERY*, календарь встреч и полевой журнал.

[Открыть сайт на GitHub Pages](https://burovgleb.github.io/recoveryvsadu/) · [Журнал](https://burovgleb.github.io/recoveryvsadu/blog/) · [События](https://burovgleb.github.io/recoveryvsadu/events/)

## Работа с сайтом

Используется Astro и Node.js 24. Установите зависимости через `npm ci`, запустите `npm run dev`. Команды `npm run build` и `npm run check:site` создают статические страницы в `dist/` и проверяют внутренние ссылки, якоря и файлы.

Материалы размещаются в Markdown. Порядок создания черновика, проверки и публикации через Codex приведён в [редакционной инструкции](docs/publishing.md). Источники фотографий и фирменной графики перечислены в [медиатеке](docs/media.md).

## Размещение

GitHub Actions публикует успешную сборку основной ветки в GitHub Pages. На pull request выполняется проверка. Адрес и базовый путь сборки берутся из конфигурации Pages. При смене домена повторно запустите workflow. Действующая площадка на recoveryvsadu.ru и поддомен Demo Day управляются отдельно.
