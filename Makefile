install:
	npm install && npx playwright install --with-deps
run:
	npx playwright test --trace on --retries=3
run-ui:
	npx playwright test --ui
run-headed:
	npx playwright test --headed
codegen:
	npx playwright codegen https://korikachat.korika.id
report:
	npx playwright show-report
