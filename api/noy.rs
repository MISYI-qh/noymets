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

type Db = tokio_postgres::Client;
type P<'a> = &'a [&'a (dyn tokio_postgres::types::ToSql + Sync)];

/// Jalankan query yang menghasilkan satu kolom JSON berbentuk teks.
async fn ambil(c: &Db, sql: &str, p: P<'_>) -> Result<Value, Error> {
    Ok(match c.query_opt(sql, p).await?.and_then(|r| r.get::<_, Option<String>>(0)) {
        Some(s) => serde_json::from_str(&s)?,
        None => Value::Null,
    })
}

const KARTU: &str = "l.id::text, l.name nama, l.kind jenis, l.summary singkat, l.born lahir, l.place tempat, l.status, l.logo::text logo";

async fn daftar_bahasa(c: &Db, syarat: &str, p: P<'_>) -> Result<Value, Error> {
    let v = ambil(c, &format!("select coalesce(json_agg(t),'[]')::text from (select {KARTU} from languages l where {syarat} order by l.created_at desc limit 100) t"), p).await?;
    Ok(v)
}

/// Log aktivitas di MongoDB. Gagal mencatat tidak menggagalkan permintaan.
async fn catat(user: &str, aksi: &str) {
    static MONGO: tokio::sync::OnceCell<mongodb::Client> = tokio::sync::OnceCell::const_new();
    let kerja = async {
        let c = MONGO.get_or_try_init(|| async {
            let uri = std::env::var("MONGODB_URI").map_err(|_| ())?;
            mongodb::Client::with_uri_str(uri).await.map_err(|_| ())
        });
        if let Ok(c) = c.await {
            let d = mongodb::bson::doc! { "user": user, "aksi": aksi, "waktu": mongodb::bson::DateTime::now() };
            let _ = c.database("noymets").collection("aktivitas").insert_one(d).await;
        }
    };
    let _ = tokio::time::timeout(std::time::Duration::from_secs(3), kerja).await;
}

async fn handler(req: Request) -> Result<Response<ResponseBody>, Error> {
    let qs = req.uri().query().unwrap_or("").to_string();
    let par = |k: &str| {
        qs.split('&').find_map(|p| p.split_once('=').filter(|(a, _)| *a == k)).map(|(_, v)| urlencoding::decode(&v.replace('+', " ")).map(|x| x.into_owned()).unwrap_or_default()).unwrap_or_default()
    };
    let (route, id, q) = (par("r"), par("id"), par("q"));
    let method = req.method().as_str().to_string();
    let head = |k: &str| req.headers().get(k).and_then(|h| h.to_str().ok()).map(String::from);
    let mime = head("content-type").unwrap_or_default();
    let uid = match head("authorization").and_then(|h| h.strip_prefix("Bearer ").map(String::from)) {
        Some(t) => tokio::task::spawn_blocking(move || verify(t)).await?,
        None => None,
    };
    let c = db().await?;
    let cari = format!("%{}%", q.replace('%', "").replace('_', "\\_"));

    // Kartu dan berkas media boleh dibuka tanpa login.
    if route == "bahasa" && method == "GET" && id.is_empty() {
        return reply(200, daftar_bahasa(&c, "l.name ilike $1 or l.kind ilike $1", &[&cari]).await?);
    }
    if route == "media" && method == "GET" {
        let Some(row) = c.query_opt("select mime, data from media where id::text = $1", &[&id]).await? else { return reply(404, json!({})) };
        return Ok(Response::builder()
            .header("content-type", row.get::<_, String>(0))
            .header("cache-control", "public, max-age=31536000, immutable")
            .body(ResponseBody::from(row.get::<_, Vec<u8>>(1)))?);
    }

    let Some(uid) = uid else { return reply(401, json!({"error": "unauthorized"})) };
    let me = c.query_opt("select id::text, username from users where firebase_uid = $1", &[&uid]).await?;
    if route == "me" {
        return reply(200, json!({"registered": me.is_some(), "username": me.map(|r| r.get::<_, String>(1))}));
    }
    let body = req.into_body().collect().await?.to_bytes();
    if body.len() > 2_000_000 { return reply(413, json!({"error": "Berkas maksimal 2 MB."})) }
    let b: Value = serde_json::from_slice(&body).unwrap_or(Value::Null);

    if route == "daftar" && method == "POST" {
        let username = b["username"].as_str().unwrap_or("");
        let country = b["country"].as_str().unwrap_or("");
        let birth = b["birth"].as_str().unwrap_or("");
        let dipakai = ["admin", "noymets", "misyi", "hulhup", "support", "root", "system", "moderator"].contains(&username.to_lowercase().as_str());
        let ok_user = !dipakai && (3..=30).contains(&username.chars().count()) && username.chars().all(|c| c.is_alphanumeric() || "._-".contains(c));
        let Some(name) = teks(&b, "name", 50).filter(|_| ok_user && country.len() == 2 && birth.len() == 10) else {
            return reply(422, json!({"errors": {"username": "Nama pengguna 3-30 karakter: huruf, angka, titik, garis bawah, atau strip."}}));
        };
        let r = c.execute(
            "insert into users (firebase_uid, name, username, username_lower, country, birth_date) values ($1,$2,$3,$4,$5::text,($6::text)::date) on conflict (firebase_uid) do nothing",
            &[&uid, &name, &username, &username.to_lowercase(), &country, &birth],
        ).await;
        return match r {
            Ok(_) => reply(200, json!({"ok": true})),
            Err(e) if e.code() == Some(&tokio_postgres::error::SqlState::UNIQUE_VIOLATION) => reply(409, json!({"errors": {"username": "Nama pengguna ini sudah dipakai."}})),
            Err(e) => Err(e.into()),
        };
    }
    let Some(me) = me else { return reply(403, json!({"error": "belum daftar"})) };
    let me: String = me.get(0);
    if method == "POST" && route != "media" {
        catat(&me, &route).await;
    }
    let salah = || reply(422, json!({"error": "Isian belum lengkap atau terlalu panjang."}));

    match (route.as_str(), method.as_str()) {
        ("media", "POST") => {
            const OK: [&str; 7] = ["image/webp", "image/png", "image/jpeg", "audio/webm", "audio/ogg", "audio/mp4", "audio/mpeg"];
            let jenis = mime.split(';').next().unwrap_or("");
            if !OK.contains(&jenis) { return reply(415, json!({"error": "Format tidak didukung."})) }
            let v = ambil(&c, "with x as (insert into media (owner, mime, data) values (($1::text)::uuid,$2,$3) returning id) select json_build_object('id', id)::text from x", &[&me, &jenis, &body.to_vec()]).await?;
            reply(200, v)
        }
        ("bahasa", "GET") => {
            let v = ambil(&c, "select row_to_json(t)::text from (select l.id::text, l.name nama, l.kind jenis, l.summary singkat, l.creator pembuat, l.born lahir, l.place tempat, l.status, l.reason alasan, l.logo::text logo, l.content isi, l.audio, u.username, l.owner::text = $2 milik,
                (select count(*) from actions a where a.target = l.id and a.kind='suka') jumlah_suka,
                (select coalesce(json_agg(kind),'[]') from actions a where a.target = l.id and a.user_id::text = $2) aksi,
                (select coalesce(json_agg(h order by h.waktu desc),'[]') from (select summary singkat, saved_at waktu from versions where language_id = l.id order by saved_at desc limit 20) h) riwayat
                from languages l join users u on u.id = l.owner where l.id::text = $1) t", &[&id, &me]).await?;
            reply(if v.is_null() { 404 } else { 200 }, v)
        }
        ("bahasa", "POST") => {
            let f = [("nama", 60), ("jenis", 30), ("singkat", 200), ("pembuat", 100), ("lahir", 60), ("tempat", 100), ("status", 30), ("alasan", 500)].map(|(k, max)| teks(&b, k, max));
            if f.iter().any(Option::is_none) { return salah() }
            let v = f.map(Option::unwrap);
            let isi = b["isi"].as_str().unwrap_or("");
            if isi.chars().count() > 20000 { return salah() }
            let logo = b["logo"].as_str().unwrap_or("");
            let audio = if b["audio"].is_array() { b["audio"].to_string() } else { "[]".into() };
            if id.is_empty() {
                let r = ambil(&c, "with x as (insert into languages (owner,name,kind,summary,creator,born,place,status,reason,content,logo,audio) values (($1::text)::uuid,$2,$3,$4,$5,$6,$7,$8,$9,$10,(nullif($11::text,''))::uuid,($12::text)::jsonb) returning id) select json_build_object('id', id)::text from x",
                    &[&me, &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7], &isi, &logo, &audio]).await?;
                return reply(200, r);
            }
            // Versi lama disimpan sebelum diubah.
            c.execute("insert into versions (language_id, summary) select id, summary from languages where id::text=$1 and owner::text=$2", &[&id, &me]).await?;
            let n = c.execute("update languages set name=$3,kind=$4,summary=$5,creator=$6,born=$7,place=$8,status=$9,reason=$10,content=$11,logo=coalesce((nullif($12::text,''))::uuid,logo),audio=($13::text)::jsonb where id::text=$1 and owner::text=$2",
                &[&id, &me, &v[0], &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7], &isi, &logo, &audio]).await?;
            if n == 1 { reply(200, json!({"id": id})) } else { reply(403, json!({})) }
        }
        ("aksi", "POST") => {
            let (Some(t), Some(k)) = (teks(&b, "id", 36), teks(&b, "kind", 10).filter(|k| ["suka", "simpan", "sorot", "ikuti"].contains(k))) else { return salah() };
            if b["on"].as_bool() == Some(true) {
                let n = c.execute("insert into actions (user_id, target, kind) values (($1::text)::uuid, ($2::text)::uuid, $3) on conflict do nothing", &[&me, &t, &k]).await?;
                if n == 1 && k != "simpan" {
                    c.execute("insert into notifications (user_id, actor, kind, link) select u, ($1::text)::uuid, $3, l from (select owner u, '/bahasa/'||id l from languages where id::text=$2 union all select id, '' from users where id::text=$2) x where u::text <> $1", &[&me, &t, &k]).await?;
                }
            } else {
                c.execute("delete from actions where user_id::text=$1 and target::text=$2 and kind=$3", &[&me, &t, &k]).await?;
            }
            reply(200, json!({"ok": true}))
        }
        ("komen", "GET") => {
            // id = bahasa (daftar komentar), komen = satu komentar beserta balasannya.
            let satu = par("komen");
            let sql = "select coalesce(json_agg(t),'[]')::text from (select k.id::text, k.body isi, k.language_id::text bahasa, u.username, (select count(*) from comments r where r.parent = k.id) balasan from comments k join users u on u.id = k.user_id where (($1 <> '' and k.language_id::text = $1 and k.parent is null) or k.id::text = $2 or k.parent::text = $2) order by k.created_at limit 200) t";
            reply(200, ambil(&c, sql, &[&id, &satu]).await?)
        }
        ("komen", "POST") => {
            let (Some(isi), Some(l)) = (teks(&b, "isi", 500), teks(&b, "id", 36)) else { return salah() };
            let parent = b["parent"].as_str().unwrap_or("");
            c.execute("insert into comments (language_id, user_id, body, parent) values (($1::text)::uuid, ($2::text)::uuid, $3, (nullif($4::text,''))::uuid)", &[&l, &me, &isi, &parent]).await?;
            c.execute("insert into notifications (user_id, actor, kind, link) select owner, ($1::text)::uuid, 'komen', '/bahasa/'||id from languages where id::text=$2 and owner::text <> $1", &[&me, &l]).await?;
            reply(200, json!({"ok": true}))
        }
        ("user", "GET") => {
            if id.is_empty() {
                return reply(200, ambil(&c, "select coalesce(json_agg(t),'[]')::text from (select username, name from users where username_lower like lower($1) limit 30) t", &[&cari]).await?);
            }
            let mut v = ambil(&c, "select row_to_json(t)::text from (select u.id::text, u.username, u.name, u.bio, u.photo::text foto, u.id::text = $2 saya,
                (select count(*) from actions a where a.target=u.id and a.kind='ikuti') pengikut,
                exists(select 1 from actions a where a.target=u.id and a.kind='ikuti' and a.user_id::text=$2) diikuti
                from users u where u.username_lower = lower($1)) t", &[&id, &me]).await?;
            if v.is_null() { return reply(404, v) }
            let target = v["id"].as_str().unwrap_or("").to_string();
            v["bahasa"] = daftar_bahasa(&c, "l.owner::text = $1", &[&target]).await?;
            v["interaksi"] = daftar_bahasa(&c, "exists(select 1 from actions a where a.target=l.id and a.user_id::text=$1 and a.kind in ('suka','sorot')) or exists(select 1 from comments k where k.language_id=l.id and k.user_id::text=$1)", &[&target]).await?;
            // Simpanan hanya untuk pemiliknya.
            v["simpan"] = if target == me { daftar_bahasa(&c, "exists(select 1 from actions a where a.target=l.id and a.user_id::text=$1 and a.kind='simpan')", &[&me]).await? } else { json!([]) };
            reply(200, v)
        }
        ("profil", "POST") => {
            let Some(name) = teks(&b, "name", 50) else { return salah() };
            let bio = b["bio"].as_str().unwrap_or("").trim();
            if bio.chars().count() > 200 { return salah() }
            let foto = b["foto"].as_str().unwrap_or("");
            c.execute("update users set name=$2, bio=$3, photo=coalesce((nullif($4::text,''))::uuid, photo) where id::text=$1", &[&me, &name, &bio, &foto]).await?;
            reply(200, json!({"ok": true}))
        }
        ("notif", "GET") => reply(200, ambil(&c, "select coalesce(json_agg(t),'[]')::text from (select n.id, n.kind, u.username, case when n.link = '' then '/u/'||u.username else n.link end link from notifications n join users u on u.id=n.actor where n.user_id::text=$1 order by n.id desc limit 50) t", &[&me]).await?),
        _ => reply(404, json!({"error": "not_found"})),
    }
}

#[tokio::main]
async fn main() -> Result<(), Error> {
    run(service_fn(handler)).await
}
