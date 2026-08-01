#!/bin/bash

# Default values
IMAGE=${IMAGE:-"ghcr.io/yuinakorn/MarkItDown"}
PLATFORM=${PLATFORM:-"linux/amd64"}
ENV_FILE=${ENV_FILE:-""}

# Determine ENV_FILE
if [ -z "$ENV_FILE" ]; then
  if [ -f ".env.production" ]; then
    ENV_FILE=".env.production"
  elif [ -f ".env.local" ]; then
    ENV_FILE=".env.local"
  elif [ -f ".env" ]; then
    ENV_FILE=".env"
  fi
fi

# Extract version from package.json
if [ -z "$VERSION" ]; then
  if [ -f "package.json" ]; then
    VERSION=$(node -p "require('./package.json').version" 2>/dev/null || echo "latest")
  else
    VERSION="latest"
  fi
fi

# Extract short SHA
if [ -z "$SHA" ]; then
  SHA=$(git rev-parse --short HEAD 2>/dev/null || echo "unknown")
fi

# Build arguments from NEXT_PUBLIC_* variables
BUILD_ARGS=""
if [ -n "$ENV_FILE" ] && [ -f "$ENV_FILE" ]; then
  echo "Using environment file: $ENV_FILE"
  # Extract variables starting with NEXT_PUBLIC_
  while IFS='=' read -r key value; do
    if [[ $key == NEXT_PUBLIC_* ]]; then
      # Remove any surrounding quotes from value
      value="${value%\"}"
      value="${value#\"}"
      value="${value%\'}"
      value="${value#\'}"
      BUILD_ARGS+="--build-arg $key=\"$value\" "
    fi
  done < <(grep -v '^#' "$ENV_FILE" | grep '=')
fi

# Construct tags
TAG_LATEST="${IMAGE}:latest"
TAG_VERSION="${IMAGE}:${VERSION}"
TAG_SHA="${IMAGE}:sha-${SHA}"

echo "Building and pushing Docker image..."
echo "Image: $IMAGE"
echo "Platform: $PLATFORM"
echo "Version: $VERSION"
echo "SHA: $SHA"

# Build and push using docker buildx
eval "docker buildx build --platform $PLATFORM $BUILD_ARGS -t $TAG_LATEST -t $TAG_VERSION -t $TAG_SHA --push ."
