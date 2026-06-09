DOCKER_USER  ?= 
IMAGE_NAME   ?= dot-lms-web
IMAGE_TAG    ?= latest
PLATFORMS    := linux/amd64,linux/arm64
BUILDER      := multiplatform-builder
FULL_IMAGE   := $(if $(DOCKER_USER),$(DOCKER_USER)/$(IMAGE_NAME),$(IMAGE_NAME)):$(IMAGE_TAG)
VITE_API_URL ?= http://localhost:3000

.PHONY: help push dev-up dev-down

help: ## Exibe os comandos disponíveis
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'

push: ## Build multi-arch e envia para o Docker Hub (requer DOCKER_USER=seuusuario)
	@docker buildx inspect $(BUILDER) > /dev/null 2>&1 || \
		docker buildx create --name $(BUILDER) --driver docker-container --bootstrap --use
	@docker buildx use $(BUILDER)
	docker buildx build \
		--platform $(PLATFORMS) \
		--build-arg VITE_API_URL=$(VITE_API_URL) \
		-t $(FULL_IMAGE) \
		--push \
		.

dev-up: ## Sobe o ambiente de desenvolvimento (requer a API rodando via dot-lms-api)
	docker compose up -d --build

dev-down: ## Derruba o ambiente de desenvolvimento
	docker compose down
