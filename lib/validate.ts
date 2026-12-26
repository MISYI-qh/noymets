export const COUNTRY_CODES =
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");

export type Field = "name" | "username" | "age" | "country";
export type Errors = Partial<Record<Field, string>>;

const RESERVED = ["admin", "noymets", "misyi", "hulhup", "support", "root", "system", "moderator"];

export function validate(f: Record<string, unknown>): Errors {
  const e: Errors = {};
  const name = typeof f.name === "string" ? f.name.trim() : "";
  if (name.length < 1 || name.length > 50) e.name = "Nama wajib diisi, maksimal 50 karakter.";

  const u = typeof f.username === "string" ? f.username : "";
  if (u !== u.trim()) e.username = "Nama pengguna tidak boleh diawali atau diakhiri spasi.";
  else if (u.length < 3 || u.length > 30) e.username = "Nama pengguna 3 sampai 30 karakter.";
  else if (!/^[\p{L}\p{N}._-]+(?: [\p{L}\p{N}._-]+)*$/u.test(u))
    e.username = "Hanya huruf, angka, titik, garis bawah, strip, dan satu spasi di antara kata.";
  else if (RESERVED.includes(u.toLowerCase())) e.username = "Nama pengguna ini tidak tersedia.";

  if (typeof f.birth !== "string" || !f.birth) e.username ??= "Isi tanggal lahir.";
  if (/\s/.test(u)) e.username = "Nama pengguna tidak boleh ada spasi.";

  if (typeof f.country !== "string" || !COUNTRY_CODES.includes(f.country)) e.country = "Pilih negara.";
  return e;
}
