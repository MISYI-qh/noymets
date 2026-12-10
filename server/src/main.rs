use std::{collections::HashMap, env, sync::Arc, time::{Duration, Instant}};

use axum::{
    extract::State,
    http::{header, HeaderMap, HeaderValue, Method, StatusCode},
    routing::{get, post},
    Json, Router,
};
use jsonwebtoken::{decode, decode_header, jwk::JwkSet, Algorithm, DecodingKey, Validation};
use regex::Regex;
use serde::Deserialize;
use serde_json::{json, Map, Value};
use sqlx::{postgres::PgPoolOptions, PgPool};
use tokio::sync::RwLock;
use tower_http::cors::CorsLayer;

const JWKS_URL: &str =
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

const COUNTRIES: &str = "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW";

const RESERVED: [&str; 8] = ["admin", "noymets", "misyi", "hulhup", "support", "root", "system", "moderator"];

struct Keys {
    at: Option<Instant>,
    map: HashMap<String, DecodingKey>,
}

struct AppState {
    db: PgPool,
    http: reqwest::Client,
    project: String,
    keys: RwLock<Keys>,
    uname: Regex,
}

type S = Arc<AppState>;
type Reply = (StatusCode, Json<Value>);

#[derive(Deserialize)]
struct Claims {
    sub: String,
    email: Option<String>,
}

#[derive(Deserialize)]
struct Daftar {
    name: String,
    username: String,
    age: i64,
    country: String,
}

async fn key_for(s: &AppState, kid: &str) -> Option<DecodingKey> {
    {
        let k = s.keys.read().await;
        if let Some(d) = k.map.get(kid) {
            return Some(d.clone());
        }
        // Kunci tak dikenal: muat ulang paling cepat sekali per menit.
        if k.at.is_some_and(|t| t.elapsed() < Duration::from_secs(60)) {
            return None;
        }
    }
    let set: JwkSet = s.http.get(JWKS_URL).send().await.ok()?.json().await.ok()?;
    let mut map = HashMap::new();
    for j in &set.keys {
        if let (Some(id), Ok(dk)) = (j.common.key_id.clone(), DecodingKey::from_jwk(j)) {
            map.insert(id, dk);
        }
    }
    let mut k = s.keys.write().await;
    k.map = map;
    k.at = Some(Instant::now());
    k.map.get(kid).cloned()
}

async fn verify(s: &AppState, h: &HeaderMap) -> Option<Claims> {
    let t = h.get(header::AUTHORIZATION)?.to_str().ok()?.strip_prefix("Bearer ")?;
    let hd = decode_header(t).ok()?;
    if hd.alg != Algorithm::RS256 {
        return None;
    }
    let key = key_for(s, &hd.kid?).await?;
    let mut v = Validation::new(Algorithm::RS256);
    v.set_audience(&[s.project.as_str()]);
    v.set_issuer(&[format!("https://securetoken.google.com/{}", s.project)]);
    let c = decode::<Claims>(t, &key, &v).ok()?.claims;
    if c.sub.is_empty() { None } else { Some(c) }
}

fn validate(s: &AppState, b: &Daftar) -> Map<String, Value> {
    let mut e = Map::new();
    let name = b.name.trim();
    if name.is_empty() || name.chars().count() > 50 {
        e.insert("name".into(), json!("Nama wajib diisi, maksimal 50 karakter."));
    }
    let u = b.username.as_str();
    let n = u.chars().count();
    let msg = if u != u.trim() {
        Some("Nama pengguna tidak boleh diawali atau diakhiri spasi.")
    } else if !(3..=30).contains(&n) {
        Some("Nama pengguna 3 sampai 30 karakter.")
    } else if !s.uname.is_match(u) {
        Some("Hanya huruf, angka, titik, garis bawah, strip, dan satu spasi di antara kata.")
    } else if RESERVED.contains(&u.to_lowercase().as_str()) {
        Some("Nama pengguna ini tidak tersedia.")
    } else {
        None
    };
    if let Some(m) = msg {
        e.insert("username".into(), json!(m));
    }
    if !(13..=120).contains(&b.age) {
        e.insert("age".into(), json!("Usia minimal 13 tahun."));
    }
    if !COUNTRIES.split(' ').any(|c| c == b.country) {
        e.insert("country".into(), json!("Pilih negara."));
    }
    e
}

fn fail(code: StatusCode, v: Value) -> Reply {
    (code, Json(v))
}

async fn health() -> &'static str {
    "ok"
}

async fn me(State(s): State<S>, h: HeaderMap) -> Reply {
    let Some(c) = verify(&s, &h).await else {
        return fail(StatusCode::UNAUTHORIZED, json!({"error": "unauthorized"}));
    };
    let r = sqlx::query_as::<_, (String, String, String)>(
        "select name, username, country::text from users where firebase_uid = $1",
    )
    .bind(&c.sub)
    .fetch_optional(&s.db)
    .await;
    match r {
        Ok(Some((name, username, country))) => fail(
            StatusCode::OK,
            json!({"registered": true, "profile": {"name": name, "username": username, "country": country}}),
        ),
        Ok(None) => fail(StatusCode::OK, json!({"registered": false})),
        Err(e) => {
            tracing::error!("me: {e}");
            fail(StatusCode::INTERNAL_SERVER_ERROR, json!({"error": "server"}))
        }
    }
}

async fn daftar(State(s): State<S>, h: HeaderMap, Json(b): Json<Daftar>) -> Reply {
    let Some(c) = verify(&s, &h).await else {
        return fail(StatusCode::UNAUTHORIZED, json!({"error": "unauthorized"}));
    };
    let errors = validate(&s, &b);
    if !errors.is_empty() {
        return fail(StatusCode::UNPROCESSABLE_ENTITY, json!({"errors": errors}));
    }
    let r = sqlx::query(
        "insert into users (firebase_uid, email, name, username, username_lower, age, country)
         values ($1, $2, $3, $4, $5, $6, $7::char(2))
         on conflict (firebase_uid) do nothing",
    )
    .bind(&c.sub)
    .bind(&c.email)
    .bind(b.name.trim())
    .bind(&b.username)
    .bind(b.username.to_lowercase())
    .bind(b.age as i16)
    .bind(&b.country)
    .execute(&s.db)
    .await;
    match r {
        Ok(_) => fail(StatusCode::OK, json!({"ok": true})),
        Err(sqlx::Error::Database(d)) if d.is_unique_violation() => fail(
            StatusCode::CONFLICT,
            json!({"errors": {"username": "Nama pengguna ini sudah dipakai."}}),
        ),
        Err(e) => {
            tracing::error!("daftar: {e}");
            fail(StatusCode::INTERNAL_SERVER_ERROR, json!({"error": "server"}))
        }
    }
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();

    let db = PgPoolOptions::new()
        .max_connections(10)
        .acquire_timeout(Duration::from_secs(5))
        .connect(&env::var("DATABASE_URL").expect("DATABASE_URL belum diisi"))
        .await
        .expect("tidak bisa terhubung ke database");

    let state: S = Arc::new(AppState {
        db,
        http: reqwest::Client::builder().timeout(Duration::from_secs(5)).build().unwrap(),
        project: env::var("FIREBASE_PROJECT_ID").unwrap_or_else(|_| "noymets".into()),
        keys: RwLock::new(Keys { at: None, map: HashMap::new() }),
        uname: Regex::new(r"^[\p{L}\p{N}._-]+(?: [\p{L}\p{N}._-]+)*$").unwrap(),
    });

    let origin = env::var("ALLOWED_ORIGIN").unwrap_or_else(|_| "https://noymets.my.id".into());
    let cors = CorsLayer::new()
        .allow_origin(HeaderValue::from_str(&origin).expect("ALLOWED_ORIGIN tidak valid"))
        .allow_methods([Method::GET, Method::POST])
        .allow_headers([header::AUTHORIZATION, header::CONTENT_TYPE]);

    let app = Router::new()
        .route("/healthz", get(health))
        .route("/v1/me", get(me))
        .route("/v1/daftar", post(daftar))
        .layer(cors)
        .with_state(state);

    let port = env::var("PORT").unwrap_or_else(|_| "8080".into());
    let listener = tokio::net::TcpListener::bind(format!("0.0.0.0:{port}")).await.unwrap();
    tracing::info!("noymets-server di port {port}");
    axum::serve(listener, app)
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .unwrap();
}
