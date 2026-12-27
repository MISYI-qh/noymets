type Teks = [id: string, en: string];
export const LEGAL: Record<string, { judul: Teks; isi: Teks[] }> = {
  "kebijakan-privasi": {
    judul: ["Privasi", "Privacy"],
    isi: [
      ["Kami menyimpan data dari akun Google untuk login, serta nama, nama pengguna, tanggal lahir, negara, bio, foto, dan konten yang kamu buat.", "We store Google sign-in data, plus your name, username, date of birth, country, bio, photo and the content you create."],
      ["Tanggal lahir dan negara tidak ditampilkan kepada pengguna lain.", "Date of birth and country are not shown to other users."],
      ["Data disimpan pada layanan Neon, Vercel, dan Firebase. Berkas media dapat dibuka siapa pun yang memiliki tautannya.", "Data is stored with Neon, Vercel and Firebase. Media files can be opened by anyone who has the link."],
    ],
  },
  "kebijakan-penggunaan": {
    judul: ["Kebijakan Penggunaan", "Usage Policy"],
    isi: [
      ["Jangan mengunggah konten ilegal, ujaran kebencian, pelecehan, atau data pribadi orang lain.", "Do not upload illegal content, hate speech, harassment or other people's personal data."],
      ["Unggah hanya audio dan gambar yang boleh kamu bagikan.", "Only upload audio and images you are allowed to share."],
    ],
  },
  "ketentuan-layanan": {
    judul: ["Ketentuan Layanan", "Terms of Service"],
    isi: [
      ["noymets adalah perpustakaan bahasa buatan Misyi. Kamu bertanggung jawab atas konten yang kamu buat.", "noymets is a language library made by Misyi. You are responsible for the content you create."],
      ["Kami dapat menghapus konten atau akun yang melanggar aturan. Layanan masih dikembangkan dan bisa berubah.", "We may remove content or accounts that break the rules. The service is still in development and may change."],
    ],
  },
};
export const slugs = Object.keys(LEGAL);
