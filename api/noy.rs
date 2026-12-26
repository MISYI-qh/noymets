use http_body_util::BodyExt;
use jsonwebtoken::{decode, decode_header, jwk::JwkSet, Algorithm, DecodingKey, Validation};
use serde_json::{json, Value};
use vercel_runtime::{run, service_fn, Error, Request, Response, ResponseBody};

const JWKS: &str = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

fn reply(code: u16, v: Value) -> Result<Response<ResponseBody>, Error> {
    Ok(Response::builder()
        .status(code)
        .header("content-type", "application/json")
        .header("cache-control", "no-store")
        .body(ResponseBody::from(v.to_string()))?)
}

fn verify(token: String) -> Option<String> {
    let header = decode_header(&token).ok()?;
    let set: JwkSet = ureq::get(JWKS).timeout(std::time::Duration::from_secs(5)).call().ok()?.into_json().ok()?;
    let key = DecodingKey::from_jwk(set.find(&header.kid?)?).ok()?;
    let mut v = Validation::new(Algorithm::RS256);
    v.set_audience(&["noymets"]);
    v.set_issuer(&["https://securetoken.google.com/noymets"]);
    let c = decode::<Value>(&token, &key, &v).ok()?.claims;
    c["sub"].as_str().filter(|s| !s.is_empty()).map(String::from)
}

async fn db() -> Result<tokio_postgres::Client, Error> {
    let url = std::env::var("DATABASE_URL")?.replace("&channel_binding=require", "").replace("channel_binding=require&", "");
    let mut roots = rustls::RootCertStore::empty();
    roots.extend(webpki_roots::TLS_SERVER_ROOTS.iter().cloned());
    let tls = rustls::ClientConfig::builder_with_provider(rustls::crypto::ring::default_provider().into())
        .with_safe_default_protocol_versions()?
        .with_root_certificates(roots)
        .with_no_client_auth();
    let (client, conn) = tokio_postgres::connect(&url, tokio_postgres_rustls::MakeRustlsConnect::new(tls)).await?;
    tokio::spawn(async move { let _ = conn.await; });
    Ok(client)
}

/// Teks wajib dengan panjang 1..=max.
fn teks<'a>(b: &'a Value, k: &str, max: usize) -> Option<&'a str> {
    b[k].as_str().map(str::trim).filter(|s| !s.is_empty() && s.chars().count() <= max)
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    let route = req.uri().query().unwrap_or("").split('&').find_map(|p| p.strip_prefix("r=")).unwrap_or("").to_string();
    let method = req.method().as_str().to_string();
    let token = req.headers().get("authorization").and_then(|h| h.to_str().ok()).and_then(|h| h.strip_prefix("Bearer ")).map(String::from);
    let uid = match token {
        Some(t) => tokio::task::spawn_blocking(move || verify(t)).await?,
        None => None,
    };
    let c = db().await?;

    // Daftar kartu boleh dilihat tamu.
    if route == "bahasa" && method == "GET" {
        let row = c.query_one(
            "select coalesce(json_agg(t),'[]')::text from (select id::text, name as nama, kind as jenis, summary as singkat, creator as pembuat, born as lahir, place as tempat, status, reason as alasan from languages order by created_at desc limit 100) t",
            &[],
        ).await?;
        return reply(200, serde_json::from_str(row.get::<_, &str>(0))?);
    }
    let Some(uid) = uid else { return reply(401, json!({"error": "unauthorized"})) };

    if route == "me" {
        let found = c.query_opt("select 1 from users where firebase_uid = $1", &[&uid]).await?.is_some();
        return reply(200, json!({"registered": found}));
    }
    if method != "POST" { return reply(405, json!({"error": "method"})) }
    let body = req.into_body().collect().await?.to_bytes();
    if body.len() > 20_000 { return reply(413, json!({"error": "too_big"})) }
    let b: Value = serde_json::from_slice(&body).unwrap_or(Value::Null);

    if route == "daftar" {
        let username = b["username"].as_str().unwrap_or("");
        let country = b["country"].as_str().unwrap_or("");
        let birth = b["birth"].as_str().unwrap_or("");
        let name = teks(&b, "name", 50);
        let ok_user = (3..=30).contains(&username.chars().count()) && !username.chars().any(char::is_whitespace);
        if name.is_none() || !ok_user || country.len() != 2 || birth.len() != 10 {
            return reply(422, json!({"errors": {"username": "Periksa lagi isian: nama pengguna 3-30 karakter tanpa spasi."}}));
        }
        let r = c.execute(
            "insert into users (firebase_uid, name, username, username_lower, country, birth_date) values ($1,$2,$3,$4,$5::text,($6::text)::date) on conflict (firebase_uid) do nothing",
            &[&uid, &name.unwrap(), &username, &username.to_lowercase(), &country, &birth],
        ).await;
        return match r {
            Ok(_) => reply(200, json!({"ok": true})),
            Err(e) if e.code() == Some(&tokio_postgres::error::SqlState::UNIQUE_VIOLATION) => reply(409, json!({"errors": {"username": "Nama pengguna ini sudah dipakai."}})),
            Err(e) => Err(e.into()),
        };
    }
    if route == "bahasa" {
        let f = [("nama", 60), ("jenis", 30), ("singkat", 200), ("pembuat", 100), ("lahir", 60), ("tempat", 100), ("status", 30), ("alasan", 500)]
            .map(|(k, max)| teks(&b, k, max));
        if f.iter().any(Option::is_none) { return reply(422, json!({"error": "Semua kolom wajib diisi."})) }
        let v = f.map(Option::unwrap);
        let n = c.execute(
            "insert into languages (owner, name, kind, summary, creator, born, place, status, reason) select id,$2,$3,$4,$5,$6,$7,$8,$9 from users where firebase_uid = $1",
            &[&uid, &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7]],
        ).await?;
        return if n == 1 { reply(200, json!({"ok": true})) } else { reply(403, json!({"error": "belum daftar"})) };
    }
    reply(404, json!({"error": "not_found"}))
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}
