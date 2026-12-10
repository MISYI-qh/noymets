FROM rust:1.90-slim AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock* ./
COPY src ./src
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/target/release/noymets-server /usr/local/bin/noymets-server
ENV PORT=8080
EXPOSE 8080
USER nobody
CMD ["noymets-server"]
