.PHONY: install dev build start lint test db-seed db-seed-expanded db-seed-deep db-reset clean

install:
	npm install

dev: install build db-seed db-seed-expanded db-seed-deep
	npm run dev

build:
	npm run build

start: install build
	npm run start

lint:
	npm run lint
	npm run type-check

test:
	npm run test

db-seed:
	npm run db:seed

db-seed-expanded:
	npm run db:seed:expanded

db-seed-deep:
	npm run db:seed:deep

db-reset:
	npm run db:reset

clean:
	rm -rf .next node_modules
