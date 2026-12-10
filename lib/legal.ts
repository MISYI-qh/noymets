export type Doc = { title: string; intro: string; sections: [string, string][] };

export const UPDATED = "10 Desember 2026";

export const docs: Record<string, Doc> = {
  "ketentuan-layanan": {
    title: "Ketentuan Layanan",
    intro: "Aturan dasar memakai noymets, layanan komunitas yang dibuat oleh Misyi.",
    sections: [
      ["Persetujuan", "Dengan membuat akun atau memakai noymets, kamu menyetujui ketentuan ini bersama Kebijakan Penggunaan dan Kebijakan Privasi."],
      ["Akun dan usia", "Kamu harus berusia minimal 13 tahun. Satu orang memakai satu akun. Nama user harus unik dan tidak boleh menyamar sebagai orang atau pihak lain. Kamu bertanggung jawab atas semua aktivitas di akunmu."],
      ["Komunitas dan grup", "Komunitas dibuat oleh sistem dan berisi paling banyak 500 orang. Grup dibuat oleh pengguna dan berisi paling banyak 100 orang. Pembuat grup menentukan aturan grupnya, selama tidak bertentangan dengan ketentuan ini."],
      ["Keluar otomatis", "Jika kamu tidak aktif di sebuah grup atau komunitas selama 2 hari, kamu keluar secara otomatis dan tempatmu dilepas untuk orang lain."],
      ["Konten kamu", "Kontenmu tetap milikmu. Kamu memberi kami izin untuk menyimpan dan menampilkannya di noymets sesuai pengaturan grup tempat kamu mengirimnya. Kamu bertanggung jawab atas apa yang kamu kirim."],
      ["Penghentian", "Kamu boleh berhenti dan menghapus akunmu kapan saja. Kami dapat membatasi atau menangguhkan akun yang melanggar ketentuan."],
      ["Perubahan", "Ketentuan ini dapat diperbarui. Perubahan penting diumumkan di dalam aplikasi sebelum berlaku."],
    ],
  },
  "kebijakan-penggunaan": {
    title: "Kebijakan Penggunaan",
    intro: "Apa yang boleh dan tidak boleh dilakukan di noymets supaya komunitas tetap nyaman.",
    sections: [
      ["Yang tidak diperbolehkan", "Ancaman dan kekerasan, pelecehan, ujaran kebencian, penipuan, spam dan akun bot, membuka data pribadi orang lain tanpa izin, melanggar hak cipta, serta mengganggu atau merusak sistem."],
      ["Perlindungan anak", "Konten seksual yang melibatkan anak, atau yang mengeksploitasi anak dalam bentuk apa pun, dilarang keras dan akan dilaporkan kepada pihak berwenang."],
      ["Aturan grup", "Pembuat grup boleh membuat aturan tambahan, misalnya tentang topik dan bahasa. Aturan grup tidak boleh membuat sesuatu yang dilarang di sini menjadi diperbolehkan."],
      ["Pelaporan", "Jika menemukan pelanggaran, laporkan lewat fitur laporan. Kami meninjau laporan dan dapat menghapus konten, membatasi akun, atau menutup grup."],
      ["Sanksi", "Sanksi dapat berupa peringatan, pembatasan sementara, sampai penghapusan akun, tergantung berat dan seringnya pelanggaran."],
    ],
  },
  "kebijakan-privasi": {
    title: "Kebijakan Privasi",
    intro: "Data apa yang kami kumpulkan, untuk apa, dan hakmu atas data itu.",
    sections: [
      ["Data yang kami kumpulkan", "Dari akun Google: nama, alamat email, dan foto profil. Dari kamu: nama user, usia, dan sandi. Dari pemakaian: grup dan komunitas yang kamu masuki, riwayat, suka, komentar, serta teks, foto, dan audio yang kamu kirim."],
      ["Untuk apa", "Untuk membuat dan mengamankan akunmu, menampilkan komunitas yang sesuai minatmu, menjalankan fitur grup, dan mencegah penyalahgunaan."],
      ["Sandi", "Sandi disimpan dalam bentuk hash, tidak pernah sebagai teks biasa, dan tidak dapat dibaca oleh kami."],
      ["Penyedia layanan", "Kami memakai penyedia infrastruktur seperti Google Firebase untuk login, serta layanan hosting dan basis data untuk menjalankan noymets. Mereka memproses data atas nama kami. Kami tidak menjual datamu."],
      ["Keamanan", "Data dikirim lewat koneksi terenkripsi (HTTPS). Akses ke data dibatasi dan dicatat. Tidak ada sistem yang sepenuhnya kebal, jadi segera beri tahu kami jika menemukan celah."],
      ["Hakmu", "Sesuai Undang-Undang Pelindungan Data Pribadi, kamu berhak mengakses, memperbaiki, dan meminta penghapusan datamu, serta menarik persetujuan. Menghapus akun menghapus datamu, kecuali yang wajib kami simpan menurut hukum."],
      ["Pengguna 13 sampai 17 tahun", "Pengguna di bawah 18 tahun sebaiknya memakai noymets dengan sepengetahuan orang tua atau wali. Kami tidak mengizinkan akun untuk anak di bawah 13 tahun."],
      ["Kontak", "Pertanyaan tentang privasi dapat disampaikan lewat misyi.my.id."],
    ],
  },
};
