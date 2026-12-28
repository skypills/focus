# Как контрибьютить

## Ветки

Работаем от `main`. Имя ветки — `<тип>/<короткое-описание>`:

```
feat/dark-mode
fix/ring-offset
docs/readme-setup
chore/update-editorconfig
```

## Коммиты

[Conventional Commits](https://www.conventionalcommits.org/): `<тип>(<область>): <что сделано>`

```
feat(timer): add long break after four sessions
fix(settings): clamp negative durations
test(timer): cover reset behaviour
docs: describe the release flow
```

Типы: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

Тело коммита отвечает на вопрос «почему», а не «что» — «что» видно в диффе.

## Процесс

1. `git switch -c feat/my-change`
2. Пишем код и тесты.
3. `npm test` — зелёный.
4. Коммитим логическими шагами (не «всё сразу»).
5. `git switch main && git merge --no-ff feat/my-change`
6. Удаляем ветку: `git branch -d feat/my-change`

## Код

- Логика без DOM — в `src/js/timer.js`, она покрыта тестами.
- Работа с DOM — только в `src/js/main.js`.
- Пользовательский текст выводим через `textContent`, не `innerHTML`.
- Новое поведение = новый тест в `tests/`.
