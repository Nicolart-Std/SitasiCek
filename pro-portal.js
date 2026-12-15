(function () {
  "use strict";

  const LICENSE_CONFIG = {
    enabled: true,
    verifyEndpoint: "https://script.google.com/macros/s/AKfycbw1evQxPjCOByDwsD8f4KUOTUhU-zwi6An3lSiIwnSB_-IuptJqsCZov7BoIw7wO9ZaeQ/exec",
    previewDemoCode: "DEMO-SITASICEK",
  };

  const PROFILE_KEY = "sitasicek_pro_profile_v1";
  const MASTERED_KEY = "sitasicek_pro_mastered_v1";
  const THEME_KEY = "sitasicek_theme_v1";
  const PGUIDE_HIDDEN_KEY = "sitasicek_pguide_hidden_v1";
  const DEVICE_ID_KEY = "sitasicek_device_id_v1";
  const LICENSE_CODE_KEY = "sitasicek_license_code_v1";
  const el = (id) => document.getElementById(id);

  const CHAT_SCENARIOS = [
    {
      id: "perdana",
      label: "1. Perkenalan pertama setelah SK pembimbing keluar",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nMohon maaf mengganggu waktunya. Saya ${d.nama}, mahasiswa (${d.nim}).\n\nBerdasarkan pengumuman program studi, Bapak/Ibu ditetapkan sebagai Dosen Pembimbing skripsi saya dengan rencana topik "${d.bab}". Sehubungan dengan hal tersebut, saya memohon arahan mengenai prosedur dan waktu yang sekiranya berkenan bagi Bapak/Ibu untuk bimbingan perdana.\n\nTerima kasih banyak atas perhatian dan kesediaan Bapak/Ibu.`,
    },
    {
      id: "kirim_draf",
      label: "2. Mengirimkan draf Bab untuk diperiksa",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nSaya ${d.nama} (${d.nim}), mahasiswa bimbingan skripsi Bapak/Ibu.\n\nIzin mengirimkan draf ${d.bab} yang telah saya susun sesuai arahan sebelumnya. Apabila Bapak/Ibu memiliki waktu luang, saya memohon kesediaan Bapak/Ibu untuk meninjau draf tersebut serta memberikan arahan jadwal bimbingan selanjutnya.\n\nTerima kasih banyak Bapak/Ibu.`,
    },
    {
      id: "kirim_revisi",
      label: "3. Menyerahkan hasil revisi beserta daftar halaman perbaikan",
      build: (d) =>
        `Selamat siang ${d.dosen}.\nSaya ${d.nama} (${d.nim}).\n\nTerima kasih atas masukan bimbingan sebelumnya. Bersama pesan ini saya lampirkan file perbaikan ${d.bab}, di mana seluruh catatan Bapak/Ibu telah saya perbaiki dan saya rangkum pada tabel tracker revisi terlampir untuk memudahkan pemeriksaan.\n\nMohon arahan selanjutnya apabila masih terdapat bagian yang perlu disempurnakan. Terima kasih Bapak/Ibu.`,
    },
    {
      id: "followup_7hari",
      label: "4. Follow-up sopan jika chat belum dibalas lebih dari 7 hari",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nMohon maaf mengganggu kesibukan Bapak/Ibu. Saya ${d.nama} (${d.nim}), mahasiswa bimbingan skripsi Bapak/Ibu.\n\nIzin menindaklanjuti draf ${d.bab} yang telah saya kirimkan sebelumnya. Apabila Bapak/Ibu berkenan, saya siap menyesuaikan jadwal untuk melakukan bimbingan tatap muka maupun daring minggu ini.\n\nTerima kasih banyak atas waktu dan pengertiannya Bapak/Ibu.`,
    },
    {
      id: "jadwal_ulang",
      label: "5. Permohonan izin berhalangan hadir & jadwal ulang darurat",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nSaya ${d.nama} (${d.nim}). Mohon maaf sebesar-besarnya, terkait jadwal bimbingan ${d.bab} hari ini, saya terpaksa memohon izin belum dapat hadir dikarenakan kondisi kesehatan yang mendesak.\n\nApabila Bapak/Ibu berkenan, saya memohon izin untuk menjadwalkan ulang bimbingan sesuai keluangan waktu Bapak/Ibu. Terima kasih banyak atas kebijaksanaan Bapak/Ibu.`,
    },
    {
      id: "mohon_acc",
      label: "6. Memohon persetujuan (ACC) daftar Seminar Proposal / Sidang",
      build: (d) =>
        `Selamat siang ${d.dosen}.\nSaya ${d.nama} (${d.nim}).\n\nSeluruh catatan perbaikan pada ${d.bab} hingga Daftar Pustaka telah saya selesaikan sesuai arahan terakhir Bapak/Ibu. Sehubungan dengan dibukanya pendaftaran sidang periode ini, saya memohon izin menanyakan apakah naskah saya sudah dapat memperoleh persetujuan (ACC), atau masih ada bagian yang perlu saya sempurnakan terlebih dahulu.\n\nTerima kasih banyak atas bimbingan Bapak/Ibu selama ini.`,
    },
    {
      id: "penguji_konfirmasi",
      label: "7. Konfirmasi jadwal & penyerahan naskah ke Dosen Penguji",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nMohon maaf mengganggu waktunya. Saya ${d.nama} (${d.nim}).\n\nBerdasarkan jadwal resmi dari program studi, Bapak/Ibu merupakan Dosen Penguji pada sidang skripsi saya mengenai "${d.bab}". Izin menanyakan apakah Bapak/Ibu menghendaki berkas naskah skripsi diserahkan dalam bentuk cetak di ruangan Bapak/Ibu atau melalui dokumen PDF?\n\nTerima kasih banyak atas arahan Bapak/Ibu.`,
    },
    {
      id: "ttd_pengesahan",
      label: "8. Meminta tanda tangan Lembar Pengesahan pasca-sidang",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nSaya ${d.nama} (${d.nim}), mahasiswa yang telah melaksanakan sidang skripsi.\n\nSeluruh catatan revisi pasca-sidang mengenai ${d.bab} telah saya perbaiki. Apabila Bapak/Ibu telah berkenan menyetujui perbaikan tersebut, mohon arahan kapan saya dapat menemui Bapak/Ibu di kampus untuk memohon tanda tangan pada Lembar Pengesahan.\n\nTerima kasih banyak Bapak/Ibu.`,
    },
    {
      id: "depan_ruangan",
      label: "9. Konfirmasi kehadiran sebelum menemui dosen di kampus",
      build: (d) =>
        `Selamat siang ${d.dosen}.\nSaya ${d.nama} (${d.nim}). Menindaklanjuti jadwal bimbingan ${d.bab} hari ini, saat ini saya sudah berada di sekitar area gedung fakultas dan siap menemui Bapak/Ibu sesuai waktu yang telah ditentukan.\n\nTerima kasih Bapak/Ibu.`,
    },
    {
      id: "tanya_metode",
      label: "10. Menanyakan kepastian penulisan sumber atau metode analisis",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nSaya ${d.nama} (${d.nim}). Dalam menyusun ${d.bab}, saya memohon petunjuk singkat Bapak/Ibu agar format rujukan dan langkah analisis yang saya gunakan selaras dengan standar yang Bapak/Ibu tetapkan sebelum saya melangkah ke tahap berikutnya.\n\nTerima kasih banyak Bapak/Ibu.`,
    },
    {
      id: "rekomendasi",
      label: "11. Memohon surat rekomendasi beasiswa atau kerja setelah lulus",
      build: (d) =>
        `Selamat pagi ${d.dosen}.\nSemoga Bapak/Ibu senantiasa sehat. Saya ${d.nama} (${d.nim}), alumni mahasiswa bimbingan skripsi Bapak/Ibu.\n\nSaat ini saya sedang melamar program ${d.bab}. Apabila Bapak/Ibu tidak keberatan, saya memohon kesediaan Bapak/Ibu untuk memberikan rekomendasi akademik. Sebagai bahan pertimbangan, saya siap melampirkan CV dan transkrip terbaru saya.\n\nTerima kasih banyak atas dukungan Bapak/Ibu.`,
    },
    {
      id: "terima_kasih",
      label: "12. Ucapan terima kasih tulus setelah resmi lulus sidang",
      build: (d) =>
        `Selamat sore ${d.dosen}.\nSaya ${d.nama} (${d.nim}). Saya ingin mengucapkan terima kasih yang sebesar-besarnya atas kesabaran, ilmu, koreksi, dan bimbingan Bapak/Ibu selama penyusunan skripsi "${d.bab}" hingga saya dapat menyelesaikan sidang dengan baik. Semoga Bapak/Ibu senantiasa diberikan kesehatan dan kelancaran. Hormat saya, ${d.nama}.`,
    },
  ];

  const QA_BANK = [
    ["Bab 1", "Mengapa Anda mengangkat judul atau topik ini?", "Sebutkan tiga pilar berurutan: (1) fenomena nyata dan data awal di lapangan, (2) research gap atau perbedaan temuan penelitian terdahulu, serta (3) urgensi praktis bagi objek penelitian."],
    ["Bab 1", "Apa kebaruan (novelty) skripsi Anda dibanding penelitian terdahulu?", "Tunjukkan pembeda pada konteks objek atau periode terbaru, penambahan variabel mediasi/moderasi, atau indikator pengukuran yang belum digabung pada riset rujukan."],
    ["Bab 1", "Dari mana Anda yakin masalah ini benar-benar terjadi di lapangan?", "Rujuk langsung data pra-survei, laporan resmi instansi, atau observasi awal yang sudah dicantumkan dalam tabel Latar Belakang Bab 1."],
    ["Bab 1", "Mengapa memilih lokasi atau objek tersebut, bukan tempat lain?", "Jelaskan alasan metodologis: karakteristik populasi paling relevan dengan variabel, fenomena masalah terukur jelas, dan akses data resmi dapat diverifikasi. Hindari alasan subjektif seperti dekat rumah."],
    ["Bab 1", "Apa dampak nyata bila masalah dalam skripsi Anda dibiarkan?", "Hubungkan dengan konsekuensi praktis pada objek penelitian, misalnya penurunan kinerja penjualan, inefisiensi biaya, atau turunnya kepuasan pengguna."],
    ["Bab 1", "Apakah seluruh Rumusan Masalah sudah terjawab di Kesimpulan?", "Pastikan jumlah dan urutan poin Kesimpulan di Bab 5 menjawab satu lawan satu setiap pertanyaan di Rumusan Masalah Bab 1."],
    ["Bab 1", "Mengapa membatasi penelitian hanya pada variabel X dan Y?", "Berdasarkan pra-survei dan literatur utama, variabel tersebut merupakan faktor paling dominan dalam ruang lingkup ini, sedangkan variabel lain direkomendasikan bagi peneliti selanjutnya."],
    ["Bab 1", "Apa manfaat praktis skripsi Anda bagi instansi yang diteliti?", "Rujuk rekomendasi operasional konkret yang diambil dari pembenahan indikator dengan skor rata-rata terendah di Bab 4."],
    ["Bab 1", "Judul Anda terkesan terlalu luas atau sempit, bagaimana penjelasannya?", "Tunjukkan subbab Batasan Masalah di Bab 1 yang sudah mengunci subjek, periode pengamatan, dan definisi operasional variabel secara terukur."],
    ["Bab 1", "Coba rangkum seluruh isi skripsi Anda dalam 2 menit!", "Gunakan pola 4 kalimat: Masalah utama di lapangan -> Metode dan ukuran sampel -> Angka temuan terpenting -> Saran praktis paling berdampak."],
    ["Bab 2", "Apa Grand Theory yang Anda pakai dan siapa pencetus aslinya?", "Sebutkan nama teori induk, tokoh beserta tahun aslinya, lalu jelaskan bagaimana teori tersebut memayungi hubungan sebab-akibat antarvariabel Anda."],
    ["Bab 2", "Mengapa memilih indikator milik Tokoh A dibanding Tokoh B?", "Karena dimensi indikator Tokoh A paling relevan dan terukur untuk karakteristik industri atau responden yang diteliti pada skripsi ini."],
    ["Bab 2", "Mengapa masih ada referensi buku yang usianya lebih dari 10 tahun?", "Sumber tersebut merupakan buku induk pencetus asli Grand Theory (sumber primer), sedangkan jurnal empiris pendukung sudah memprioritaskan terbitan 5 tahun terakhir."],
    ["Bab 2", "Bagaimana alur Anda merumuskan hipotesis penelitian?", "Melalui penalaran deduktif dari teori di Bab 2 yang diperkuat oleh minimal 2 sampai 3 temuan jurnal penelitian terdahulu yang relevan."],
    ["Bab 2", "Apa perbedaan variabel mediasi (intervening) dan moderasi?", "Mediasi adalah perantara alur pengaruh (X memengaruhi M lalu M memengaruhi Y), sedangkan moderasi memperkuat atau memperlemah pengaruh langsung X terhadap Y."],
    ["Bab 2", "Apakah seluruh jurnal di Penelitian Terdahulu sudah Anda baca?", "Kuasai empat hal inti dari setiap jurnal di tabel Penelitian Terdahulu: siapa objeknya, apa metodenya, apa hasilnya, dan apa bedanya dengan riset Anda."],
    ["Bab 2", "Mengapa ada jurnal terdahulu yang hasilnya berlawanan dengan hipotesis Anda?", "Perbedaan temuan itulah yang menjadi research gap mengapa hubungan variabel tersebut perlu diuji kembali pada populasi dan konteks waktu saat ini."],
    ["Bab 2", "Apa beda definisi konseptual dan definisi operasional variabel?", "Konseptual adalah pengertian teoretis menurut pakar, sedangkan operasional adalah cara konkret mengukur variabel tersebut menjadi indikator atau angka di lapangan."],
    ["Bab 3", "Mengapa memilih metode kuantitatif (atau kualitatif)?", "Kuantitatif dipilih karena tujuan riset menguji hipotesis pengaruh terukur secara statistik pada populasi; kualitatif dipilih bila menggali proses dan makna mendalam."],
    ["Bab 3", "Mengapa memakai rumus Slovin (atau Lemeshow) untuk menentukan sampel?", "Slovin digunakan ketika jumlah populasi target diketahui pasti (N), sedangkan Lemeshow digunakan saat jumlah populasi pasti tidak diketahui."],
    ["Bab 3", "Mengapa memakai batas toleransi kesalahan (error) 5% atau 10%?", "Tingkat error 5% (kepercayaan 95%) adalah standar baku penelitian sosial-ekonomi, sedangkan 10% lazim dipakai pada survei lapangan dengan keterbatasan jangkauan populasi."],
    ["Bab 3", "Teknik sampling apa yang dipakai dan apa kriteria respondennya?", "Sebutkan tekniknya (misal purposive sampling) lalu bacakan syarat inklusi responden yang tertulis di Bab 3 secara tegas."],
    ["Bab 3", "Bagaimana menjamin responden mengisi kuesioner secara jujur dan valid?", "Melalui pertanyaan penyaring di awal kuesioner, jaminan kerahasiaan identitas responden, serta pemeriksaan kelengkapan jawaban sebelum tabulasi."],
    ["Bab 3", "Mengapa memakai Skala Likert 1-5 (atau 1-4 tanpa pilihan Netral)?", "Skala 5 memberi ruang objektif bagi responden yang benar-benar netral; skala 4 dipakai bila peneliti ingin mencegah kecenderungan memilih titik aman di tengah."],
    ["Bab 3", "Apa tindakan Anda jika ada butir pertanyaan yang tidak valid saat uji coba?", "Butir dengan r-hitung di bawah r-tabel diperbaiki kalimatnya atau dieliminasi sepanjang seluruh indikator variabel masih terwakili oleh butir valid lainnya."],
    ["Bab 3", "Apa makna nilai Cronbach's Alpha di atas 0,70?", "Menunjukkan instrumen kuesioner memiliki konsistensi internal yang andal, sehingga pengukuran akan stabil bila diujikan kembali pada kondisi setara."],
    ["Bab 3", "Pada riset kualitatif, bagaimana menguji keabsahan data?", "Melalui triangulasi sumber (lintas informan kunci), triangulasi teknik (wawancara, observasi, dokumen), serta member check kepada informan."],
    ["Bab 3", "Pada riset kualitatif, kapan Anda berhenti menambah informan?", "Ketika telah tercapai saturasi data (data jenuh), yakni wawancara tambahan tidak lagi memunculkan informasi atau pola kategori baru."],
    ["Bab 4", "Mengapa wajib melakukan Uji Asumsi Klasik sebelum regresi?", "Untuk memastikan model estimasi bersifat BLUE (Best Linear Unbiased Estimator) sehingga koefisien regresi tidak bias dan valid ditarik kesimpulan."],
    ["Bab 4", "Bagaimana solusi jika uji normalitas awal tidak normal?", "Memeriksa pencilan (outlier) ekstrem yang valid secara statistik, melakukan transformasi variabel sesuai rujukan buku statistik, atau memakai metode non-parametrik/bootstrapping."],
    ["Bab 4", "Apa arti nilai R-Square sebesar X% pada hasil Anda?", "Sebesar X% variasi perubahan pada variabel Y mampu dijelaskan oleh variabel bebas di dalam model, sedangkan sisanya (100% - X%) dipengaruhi faktor lain di luar model."],
    ["Bab 4", "Nilai R-Square Anda tergolong rendah, apakah penelitian Anda gagal?", "Tidak gagal. Pada data survei perilaku manusia, R-Square moderat sangat lazim karena banyak faktor eksternal di lapangan; yang utama Uji F model layak dan analisisnya jujur."],
    ["Bab 4", "Apa perbedaan fungsi Uji t dan Uji F?", "Uji t menguji signifikansi pengaruh masing-masing variabel X secara parsial terhadap Y, sedangkan Uji F menguji kelayakan model secara simultan."],
    ["Bab 4", "Hipotesis Anda ditolak (tidak signifikan), apakah skripsi Anda salah?", "Sama sekali tidak salah selama prosedur metodologinya benar. Jelaskan kondisi nyata di lapangan mengapa faktor itu tidak berdampak pada responden Anda, lalu dukung dengan jurnal terdahulu yang sejalan."],
    ["Bab 4", "Indikator mana yang skornya tertinggi dan terendah di Bab 4?", "Hafalkan keduanya sebelum sidang: skor tertinggi adalah kekuatan objek penelitian, sedangkan skor terendah wajib menjadi dasar kalimat Saran praktis di Bab 5."],
    ["Bab 4", "Apa arti tanda negatif (-) pada koefisien regresi?", "Menandakan arah pengaruh berlawanan: ketika nilai variabel X naik, maka variabel Y justru turun."],
    ["Bab 4", "Apa makna nilai signifikansi (p-value) lebih kecil dari 0,05?", "Peluang kekeliruan menolak H0 di bawah 5%, sehingga terdapat bukti statistik yang kuat bahwa pengaruh tersebut nyata, bukan faktor kebetulan sampel."],
    ["Bab 4", "Apa isi subbab Pembahasan agar tidak sekadar mengulang angka tabel?", "Pembahasan wajib merajut tiga hal: (1) makna faktual angka di lapangan, (2) konfirmasi terhadap Grand Theory Bab 2, dan (3) posisi temuan dibanding jurnal terdahulu."],
    ["Bab 5", "Mengapa di Kesimpulan tidak disarankan menumpuk angka statistik mentah?", "Kesimpulan bertugas menjawab Rumusan Masalah dalam pernyataan substantif yang jernih, sedangkan bukti angka rinci sudah tuntas disajikan di Bab 4."],
    ["Bab 5", "Apa keterbatasan penelitian (limitations) dalam skripsi Anda?", "Sebutkan batasan metodologis secara objektif (misal cakupan sampel baru satu kota/sektor atau pengamatan satu titik waktu), bukan keluhan pribadi soal waktu atau biaya."],
    ["Bab 5", "Bagaimana membuat Saran praktis yang tidak terdengar klise?", "Tunjuk langsung butir pernyataan kuesioner berskor terendah di Bab 4, lalu usulkan langkah perbaikan nyata yang bisa dieksekusi oleh pihak objek penelitian."],
    ["Bab 5", "Apa saran spesifik bagi peneliti selanjutnya?", "Menambah variabel baru untuk memperbesar daya jelas R-Square, memperluas perbandingan objek, atau memakai pendekatan mixed methods."],
    ["Bab 5", "Apakah Anda mengolah data sendiri? Jelaskan urutannya!", "Jelaskan runtut: tabulasi & coding data mentah di Excel -> pembersihan data -> uji validitas & reliabilitas -> uji asumsi klasik -> uji regresi & hipotesis."],
    ["Bab 5", "Bagaimana cara mencegah teguran kutipan tidak sinkron dengan Daftar Pustaka?", "Seluruh naskah Bab 1-5 dan Daftar Pustaka diaudit silang dengan SitasiCek untuk memastikan nol kutipan terlewat dan minimal 80% referensi mutakhir."],
    ["Bab 5", "Jika riset ini diulang, apa satu hal metodologis yang ingin Anda tingkatkan?", "Memperbesar proporsi sampel lintas segmen atau menambahkan wawancara singkat pendukung agar penjelasan kualitatif atas hasil statistik makin kaya."],
    ["Bab 5", "Apa kontribusi teoretis dari skripsi Anda?", "Memberikan bukti empiris terbaru mengenai keberlakuan Grand Theory pada konteks perilaku konsumen atau organisasi di Indonesia saat ini."],
    ["Bab 5", "Mengapa memilih SmartPLS dibanding SPSS (atau sebaliknya)?", "SPSS regresi/CB-SEM tepat untuk pengujian teori mapan dengan asumsi parametrik; SmartPLS tepat untuk model jalur kompleks atau ukuran sampel moderat berbasis prediksi varians."],
    ["Bab 5", "Bagaimana penerapan etika penelitian pada responden Anda?", "Menggunakan lembar persetujuan (informed consent), partisipasi sukarela, menjaga anonimitas data pribadi, dan memakai data murni untuk riset akademik."],
    ["Bab 5", "Apa satu temuan lapangan paling menarik di luar dugaan awal Anda?", "Siapkan satu fakta menarik dari karakteristik demografi atau pola jawaban responden yang membuktikan Anda benar-benar terjun memahami data."],
    ["Bab 5", "Menurut Anda, nilai berapa yang pantas untuk sidang hari ini?", "Sampaikan dengan rendah hati dan percaya diri: menyerahkan penilaian objektif sepenuhnya kepada Dewan Penguji atas kerja jujur dan maksimal yang telah dilakukan, serta siap menuntaskan setiap revisi."],
  ];

  // [title, timeLabel, startSec, endSec, scriptBuilder]
  const SLIDE_TEMPLATES = [
    ["Slide 1: Judul, Identitas & Dosen Pembimbing", "00.00 - 00.45", 0, 45, (j) => `Selamat pagi Bapak/Ibu Ketua Sidang, Bapak/Ibu Dosen Penguji, serta Dosen Pembimbing yang saya hormati. Terima kasih atas kesempatan yang diberikan. Hari ini saya akan memaparkan hasil penelitian skripsi saya yang berjudul "${j}".`],
    ["Slide 2: Fenomena Data & Kesenjangan Riset", "00.45 - 02.00", 45, 120, (j) => `Penelitian mengenai "${j}" ini berangkat dari data fenomena nyata di lapangan serta adanya perbedaan temuan pada penelitian terdahulu, sehingga penting untuk diuji secara empiris pada objek penelitian ini.`],
    ["Slide 3: Rumusan Masalah & Tujuan", "02.00 - 02.45", 120, 165, () => `Berdasarkan latar belakang tersebut, fokus rumusan masalah dalam penelitian ini diringkas menjadi poin pertanyaan utama sebagaimana tampil pada layar.`],
    ["Slide 4: Kerangka Pemikiran & Hipotesis", "02.45 - 03.45", 165, 225, () => `Berlandaskan Grand Theory yang digunakan serta dukungan jurnal 5 tahun terakhir, berikut adalah bagan kerangka pemikiran beserta hipotesis penelitian yang diajukan.`],
    ["Slide 5: Metodologi, Populasi & Sampel", "03.45 - 04.45", 225, 285, () => `Penelitian ini menggunakan pendekatan terukur dengan penentuan sampel minimum yang representatif, serta telah melalui tahapan pengumpulan data sesuai kriteria responden.`],
    ["Slide 6: Profil Responden & Uji Instrumen", "04.45 - 05.45", 285, 345, () => `Sebelum pengujian hipotesis, seluruh butir instrumen penelitian telah dinyatakan valid dan reliabel dengan nilai Cronbach's Alpha di atas 0,70 serta lolos uji prasyarat analisis.`],
    ["Slide 7: Hasil Uji Hipotesis (Inti Bab 4)", "05.45 - 07.30", 345, 450, () => `Masuk pada temuan utama di Bab 4: tabel di layar merangkum nilai koefisien, nilai signifikansi, dan keputusan untuk masing-masing hipotesis beserta daya jelas R-Square model.`],
    ["Slide 8: Pembahasan Temuan Lapangan", "07.30 - 08.30", 450, 510, () => `Temuan angka tersebut terjadi karena karakteristik nyata pada subjek penelitian yang selaras dengan landasan teori di Bab 2 serta memperkaya temuan riset terdahulu.`],
    ["Slide 9: Kesimpulan & Saran Operasional", "08.30 - 09.30", 510, 570, () => `Sebagai kesimpulan, seluruh rumusan masalah telah terjawab. Adapun saran praktis paling prioritas difokuskan pada pembenahan indikator yang memiliki skor terendah di Bab 4.`],
    ["Slide 10: Penutup", "09.30 - 10.00", 570, 600, () => `Demikian pemaparan ringkas hasil penelitian skripsi saya. Selanjutnya saya memohon arahan, masukan, dan pertanyaan dari Bapak serta Ibu Dewan Penguji. Terima kasih.`],
  ];

  let currentQBab = "all";
  let qaViewMode = "list"; // "list" | "focus"
  let focusPos = 0;
  let focusRevealed = false;
  let masteredSet = new Set();
  let toastTimer = null;
  let secondsLeft = 600;
  let timerInterval = null;
  let lenisInstance = null;

  function scrollToTarget(elOrSelector) {
    const node = typeof elOrSelector === "string" ? document.querySelector(elOrSelector) : elOrSelector;
    if (!node) return;
    if (lenisInstance) {
      lenisInstance.scrollTo(node, { offset: -12 });
    } else {
      node.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showToast(msg) {
    const t = el("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2300);
  }

  function escapeHtml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getResolvedTheme() {
    const forced = document.documentElement.dataset.theme;
    if (forced === "dark" || forced === "light") return forced;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncThemeButton() {
    const isDark = getResolvedTheme() === "dark";
    const btn = el("btn-theme-toggle");
    const sun = el("theme-ico-sun");
    const moon = el("theme-ico-moon");
    const lbl = el("theme-label");
    if (btn) btn.setAttribute("aria-pressed", isDark ? "true" : "false");
    if (sun) sun.classList.toggle("hidden", !isDark);
    if (moon) moon.classList.toggle("hidden", isDark);
    if (lbl) lbl.textContent = isDark ? "Mode Terang" : "Mode Gelap";
  }

  function initTheme() {
    syncThemeButton();
    const btn = el("btn-theme-toggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const next = getResolvedTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore
      }
      syncThemeButton();
      showToast(next === "dark" ? "Mode gelap diaktifkan" : "Mode terang diaktifkan");
    });
  }

  function updateChatCharCount() {
    const out = el("chat-output");
    const badge = el("chat-char-count");
    if (out && badge) {
      badge.textContent = `${out.value.length} karakter`;
    }
  }

  function getActiveSlideIndex() {
    if (secondsLeft === 600 && !timerInterval) return -1;
    const elapsed = Math.min(599, Math.max(0, 600 - secondsLeft));
    return SLIDE_TEMPLATES.findIndex((s) => elapsed >= s[2] && elapsed < s[3]);
  }

  function updateTimerUI() {
    const disp = el("timer-display");
    if (!disp) return;
    const mins = Math.floor(secondsLeft / 60);
    const secs = secondsLeft % 60;
    disp.textContent = `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;

    const fill = el("timer-progress-fill");
    if (fill) {
      const pct = Math.round(((600 - secondsLeft) / 600) * 100);
      fill.style.width = `${pct}%`;
    }

    const activeIdx = getActiveSlideIndex();
    const lbl = el("timer-active-slide");
    if (lbl) {
      lbl.textContent =
        activeIdx >= 0
          ? `Sedang dibahas: Slide ${activeIdx + 1} (${SLIDE_TEMPLATES[activeIdx][1]})`
          : "Siap mulai: Slide 1";
    }
    renderSlides();
  }

  function setTimerIcons(running) {
    const playIco = el("timer-icon-play");
    const pauseIco = el("timer-icon-pause");
    if (playIco) playIco.classList.toggle("hidden", running);
    if (pauseIco) pauseIco.classList.toggle("hidden", !running);
  }

  function loadSavedState() {
    try {
      const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}");
      if (p.nama) el("chat-nama").value = p.nama;
      if (p.nim) el("chat-nim").value = p.nim;
      if (p.dosen) el("chat-dosen").value = p.dosen;
      if (p.bab) el("chat-bab").value = p.bab;
      if (p.wa) el("chat-wa").value = p.wa;
      if (p.judul) el("slide-judul").value = p.judul;
    } catch {
      // Ignore
    }
    try {
      const m = JSON.parse(localStorage.getItem(MASTERED_KEY) || "[]");
      if (Array.isArray(m)) masteredSet = new Set(m);
    } catch {
      // Ignore
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          nama: el("chat-nama").value,
          nim: el("chat-nim").value,
          dosen: el("chat-dosen").value,
          bab: el("chat-bab").value,
          wa: el("chat-wa").value,
          judul: el("slide-judul").value,
        })
      );
    } catch {
      // Ignore
    }
  }

  function saveMastered() {
    try {
      localStorage.setItem(MASTERED_KEY, JSON.stringify(Array.from(masteredSet)));
    } catch {
      // Ignore
    }
  }

  function renderChat() {
    saveProfile();
    const d = {
      nama: el("chat-nama").value.trim() || "[Nama Lengkap]",
      nim: el("chat-nim").value.trim() || "NIM [Nomor NIM]",
      dosen: el("chat-dosen").value.trim() || "Bapak/Ibu Dosen",
      bab: el("chat-bab").value.trim() || "Bab Skripsi",
    };
    const selectedId = el("chat-scenario").value;
    const found = CHAT_SCENARIOS.find((s) => s.id === selectedId) || CHAT_SCENARIOS[0];
    el("chat-output").value = found.build(d);
    updateChatCharCount();
  }

  function getFilteredQAs() {
    const q = el("qa-search").value.trim().toLowerCase();
    const list = [];
    QA_BANK.forEach(([bab, question, answer], idx) => {
      if (currentQBab !== "all" && bab !== currentQBab) return;
      if (q && !question.toLowerCase().includes(q) && !answer.toLowerCase().includes(q)) return;
      list.push({ idx, bab, question, answer });
    });
    return list;
  }

  function renderFocusCard(filtered) {
    const stage = el("qa-focus-stage");
    const listEl = el("qa-list");
    if (qaViewMode !== "focus") {
      stage.classList.add("hidden");
      listEl.classList.remove("hidden");
      return;
    }

    listEl.classList.add("hidden");
    stage.classList.remove("hidden");

    if (filtered.length === 0) {
      el("fc-bab").textContent = "Kosong";
      el("fc-counter").textContent = "0 / 0";
      el("fc-question").textContent = "Tidak ada pertanyaan yang cocok dengan kata kunci pencarian.";
      el("fc-answer-wrap").classList.add("hidden");
      el("btn-fc-reveal").disabled = true;
      el("btn-fc-master").disabled = true;
      el("btn-fc-prev").disabled = true;
      el("btn-fc-next").disabled = true;
      return;
    }

    if (focusPos >= filtered.length) focusPos = 0;
    if (focusPos < 0) focusPos = filtered.length - 1;

    const item = filtered[focusPos];
    const done = masteredSet.has(item.idx);

    el("fc-bab").textContent = item.bab;
    el("fc-counter").textContent = `Kartu ${focusPos + 1} / ${filtered.length}`;
    el("fc-question").textContent = `${item.idx + 1}. ${item.question}`;
    el("fc-answer").textContent = item.answer;
    el("fc-answer-wrap").classList.toggle("hidden", !focusRevealed);

    el("btn-fc-reveal").disabled = false;
    el("btn-fc-reveal").textContent = focusRevealed ? "Sembunyikan Jawaban" : "Buka Jawaban";

    const masterBtn = el("btn-fc-master");
    masterBtn.disabled = false;
    masterBtn.className = `btn btn-sm ${done ? "btn-primary" : "btn-secondary"}`;
    masterBtn.textContent = done ? "Sudah dikuasai" : "Tandai sudah dikuasai";

    el("btn-fc-prev").disabled = filtered.length <= 1;
    el("btn-fc-next").disabled = filtered.length <= 1;
  }

  function renderQA() {
    el("qa-progress").textContent = `${masteredSet.size} dari ${QA_BANK.length} dikuasai`;
    const bar = el("qa-progress-bar");
    if (bar) {
      bar.style.width = `${Math.round((masteredSet.size / QA_BANK.length) * 100)}%`;
    }

    const filtered = getFilteredQAs();
    renderFocusCard(filtered);

    const container = el("qa-list");
    const itemsHtml = filtered.map(({ idx, bab, question, answer }) => {
      const done = masteredSet.has(idx);
      const checkSvg = done
        ? `<span class="qa-check-dot" aria-hidden="true"><svg class="svg-ico svg-ico-sm" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm-1.2 14.2-3.5-3.5 1.4-1.4 2.1 2.1 4.8-4.8 1.4 1.4z"/></svg></span>`
        : "";
      const chevronSvg = `<svg class="svg-ico svg-ico-sm qa-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>`;

      return `
        <details class="qa-item${done ? " qa-done" : ""}">
          <summary>
            <span class="qa-sum-left">${checkSvg}<span>${idx + 1}. ${escapeHtml(question)}</span></span>
            <span class="qa-sum-right">
              <span class="qa-bab-tag">${escapeHtml(bab)}${done ? " • Dikuasai" : ""}</span>
              ${chevronSvg}
            </span>
          </summary>
          <p class="qa-answer">${escapeHtml(answer)}</p>
          <div class="qa-foot">
            <button type="button" class="btn ${done ? "btn-primary" : "btn-secondary"} btn-sm btn-toggle-master" data-qidx="${idx}">
              ${done ? "Sudah dikuasai" : "Tandai sudah dikuasai"}
            </button>
          </div>
        </details>
      `;
    });

    container.innerHTML =
      itemsHtml.length > 0
        ? itemsHtml.join("")
        : `<p class="helper-note">Tidak ada pertanyaan yang cocok dengan kata kunci pencarian.</p>`;

    container.querySelectorAll(".btn-toggle-master").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.qidx);
        if (masteredSet.has(i)) masteredSet.delete(i);
        else masteredSet.add(i);
        saveMastered();
        renderQA();
      });
    });
  }

  function renderSlides() {
    saveProfile();
    const judul = el("slide-judul").value.trim() || "[Judul Skripsi Lengkap Anda]";
    const activeIdx = getActiveSlideIndex();

    const listEl = el("slide-list");
    listEl.innerHTML = SLIDE_TEMPLATES.map(([title, time, , , fn], i) => {
      const isNow = i === activeIdx;
      return `
        <div class="slide-row${isNow ? " slide-active" : ""}">
          <div class="slide-row-head">
            <span>${escapeHtml(title)}</span>
            <span class="slide-badges">
              ${isNow ? `<span class="live-now-pill">Sedang dibahas</span>` : ""}
              <span class="slide-time">Menit ${escapeHtml(time)}</span>
            </span>
          </div>
          <p class="slide-talk">"${escapeHtml(fn(judul))}"</p>
          <div class="slide-foot">
            <button type="button" class="row-copy-btn slide-copy-btn" data-sidx="${i}">Salin slide</button>
          </div>
        </div>
      `;
    }).join("");

    listEl.querySelectorAll(".slide-copy-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const idx = Number(btn.dataset.sidx);
        const s = SLIDE_TEMPLATES[idx];
        if (!s) return;
        const text = `${s[0]} (${s[1]})\n"${s[4](judul)}"`;
        try {
          await navigator.clipboard.writeText(text);
          showToast(`Skrip Slide ${idx + 1} disalin`);
        } catch {
          showToast("Gagal menyalin otomatis");
        }
      });
    });
  }

  function switchPortalTab(name, updateHash) {
    if (!["chat", "flashcard", "slides"].includes(name)) name = "chat";
    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.ptab === name;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll("[data-mbn-ptab]").forEach((b) => {
      b.classList.toggle("active", b.dataset.mbnPtab === name);
    });
    el("ptab-chat").classList.toggle("active", name === "chat");
    el("ptab-flashcard").classList.toggle("active", name === "flashcard");
    el("ptab-slides").classList.toggle("active", name === "slides");

    const panelEl = el(`ptab-${name}`);
    if (panelEl && window.Motion && window.Motion.animate) {
      const targets = panelEl.querySelectorAll(".calc-inputs, .calc-output, .qa-progress-banner, .qa-toolbar, .fc-card, .slides-topbar, .slide-row");
      if (targets.length > 0) {
        window.Motion.animate(
          targets,
          { opacity: [0.45, 1], y: [10, 0] },
          { duration: 0.28, delay: window.Motion.stagger(0.03), ease: [0.22, 1, 0.36, 1] }
        );
      }
    }
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }

    if (updateHash) {
      try {
        history.replaceState(null, "", `#${name}`);
      } catch {
        // Ignore
      }
    }
  }

  function initPortalGuide() {
    const body = el("portal-guide-body");
    const toggle = el("btn-toggle-pguide");
    if (body && toggle) {
      const applyHidden = (hidden) => {
        body.classList.toggle("hidden", hidden);
        toggle.textContent = hidden ? "Tampilkan" : "Sembunyikan";
        toggle.setAttribute("aria-expanded", hidden ? "false" : "true");
      };
      try {
        applyHidden(localStorage.getItem(PGUIDE_HIDDEN_KEY) === "1");
      } catch {
        applyHidden(false);
      }
      toggle.addEventListener("click", () => {
        const nextHidden = !body.classList.contains("hidden");
        applyHidden(nextHidden);
        try {
          localStorage.setItem(PGUIDE_HIDDEN_KEY, nextHidden ? "1" : "0");
        } catch {
          // Ignore
        }
      });
    }

    const openModal = () => {
      el("portal-guide-modal").classList.remove("hidden");
      if (lenisInstance) lenisInstance.stop();
    };
    const closeModal = () => {
      el("portal-guide-modal").classList.add("hidden");
      if (lenisInstance) lenisInstance.start();
    };

    el("btn-portal-guide").addEventListener("click", openModal);
    el("btn-pguide-open").addEventListener("click", openModal);
    el("btn-close-pguide").addEventListener("click", closeModal);
    el("btn-pguide-ok").addEventListener("click", closeModal);
    el("portal-guide-modal").addEventListener("click", (e) => {
      if (e.target === el("portal-guide-modal")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function getOrCreateDeviceId() {
    try {
      const saved = localStorage.getItem(DEVICE_ID_KEY);
      if (saved && saved.length >= 8) return saved;
      const fresh =
        window.crypto && typeof window.crypto.randomUUID === "function"
          ? window.crypto.randomUUID()
          : `DEV-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`.toUpperCase();
      localStorage.setItem(DEVICE_ID_KEY, fresh);
      return fresh;
    } catch {
      return `MEM-${Math.random().toString(36).slice(2, 12).toUpperCase()}`;
    }
  }

  function maskCode(code) {
    const clean = String(code || "").trim().toUpperCase();
    if (clean.length <= 6) return clean;
    return `${clean.slice(0, 5)}••••${clean.slice(-4)}`;
  }

  function showLicenseError(msg) {
    const errBox = el("license-error");
    if (!errBox) return;
    if (!msg) {
      errBox.textContent = "";
      errBox.classList.add("hidden");
      return;
    }
    errBox.textContent = msg;
    errBox.classList.remove("hidden");
  }

  function unlockPortal(code, ownerName) {
    showLicenseError("");
    el("license-gate").classList.add("hidden");
    el("portal-hero-unlocked").classList.remove("hidden");
    el("portal-protected-content").classList.remove("hidden");
    el("portal-mobile-nav").classList.remove("hidden");

    const tutCta = el("pro-tut-cta");
    if (tutCta) {
      tutCta.setAttribute("href", "#downloads-section");
      tutCta.innerHTML = "Langsung pakai alatnya &rarr;";
    }

    document.querySelectorAll(".dl-trigger").forEach((link) => {
      const targetHref = link.getAttribute("data-dl-href");
      if (targetHref) link.setAttribute("href", targetHref);
    });

    const lbl = el("license-active-label");
    if (lbl) {
      const suffix = ownerName ? ` (${ownerName})` : "";
      lbl.textContent = `Lisensi aktif di perangkat ini: ${maskCode(code)}${suffix}`;
    }

    try {
      localStorage.setItem(LICENSE_CODE_KEY, String(code).trim().toUpperCase());
    } catch {
      // Ignore
    }

    revealWordsInScope(el("portal-hero-unlocked"));
    revealWordsInScope(el("portal-protected-content"));
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  }

  function lockPortal(clearSaved) {
    el("portal-hero-unlocked").classList.add("hidden");
    el("portal-protected-content").classList.add("hidden");
    el("portal-mobile-nav").classList.add("hidden");
    el("license-gate").classList.remove("hidden");

    const tutCta = el("pro-tut-cta");
    if (tutCta) {
      tutCta.setAttribute("href", "#license-gate");
      tutCta.innerHTML = "Masukkan kode akses &rarr;";
    }

    document.querySelectorAll(".dl-trigger").forEach((link) => {
      link.setAttribute("href", "#locked");
    });

    if (clearSaved) {
      try {
        localStorage.removeItem(LICENSE_CODE_KEY);
      } catch {
        // Ignore
      }
    }
  }

  async function verifyAccessCode(rawCode, opts) {
    const options = opts || {};
    const code = String(rawCode || "").trim().toUpperCase();
    const btn = el("btn-verify-license");

    if (!code) {
      if (!options.silent) showLicenseError("Masukkan kode akses terlebih dahulu.");
      return false;
    }

    showLicenseError("");
    if (btn && !options.silent) {
      btn.disabled = true;
      btn.textContent = "Memeriksa...";
    }

    try {
      // Mode Pratinjau Lokal (sebelum Web App URL Google Apps Script dipasang)
      if (!LICENSE_CONFIG.verifyEndpoint) {
        if (code === LICENSE_CONFIG.previewDemoCode) {
          unlockPortal(code, "Mode Pratinjau");
          if (!options.silent) showToast("Portal Pro terbuka (Mode Pratinjau)");
          return true;
        }
        if (!options.silent) {
          showLicenseError(
            `Mode pratinjau aktif: gunakan kode ${LICENSE_CONFIG.previewDemoCode} untuk uji coba sebelum server Google Sheets disambungkan.`
          );
        }
        return false;
      }

      const deviceId = getOrCreateDeviceId();
      const res = await fetch(LICENSE_CONFIG.verifyEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "verify", code, deviceId }),
      });
      const data = await res.json();

      if (data && data.ok) {
        unlockPortal(data.code || code, data.ownerName || "");
        if (!options.silent) {
          showToast(data.firstActivation ? "Kode diaktifkan & dikunci ke perangkat ini" : "Akses Pro aktif");
        }
        return true;
      }

      lockPortal(true);
      if (!options.silent) {
        showLicenseError((data && data.message) || "Kode akses tidak valid atau sudah dipakai di perangkat lain.");
      }
      return false;
    } catch {
      if (options.allowOfflineFallback) {
        unlockPortal(code, "Offline");
        return true;
      }
      if (!options.silent) {
        showLicenseError("Gagal terhubung ke server verifikasi. Pastikan koneksi internet aktif lalu coba lagi.");
      }
      return false;
    } finally {
      if (btn && !options.silent) {
        btn.disabled = false;
        btn.textContent = "Buka Portal Pro";
      }
    }
  }

  function initLicenseGate() {
    if (!LICENSE_CONFIG.enabled) {
      unlockPortal("OPEN-ACCESS", "");
      return;
    }

    const previewHint = el("license-preview-hint");
    if (previewHint) {
      previewHint.classList.toggle("hidden", Boolean(LICENSE_CONFIG.verifyEndpoint));
    }

    const inputEl = el("license-code-input");
    const formEl = el("license-form");
    if (formEl && inputEl) {
      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        verifyAccessCode(inputEl.value, { silent: false });
      });
    }

    el("btn-license-logout").addEventListener("click", () => {
      lockPortal(true);
      if (inputEl) {
        inputEl.value = "";
        inputEl.focus();
      }
      showToast("Silakan masukkan kode akses lain");
    });

    // Cek parameter URL ?kode=... dari email otomatis pembeli
    let urlCode = "";
    try {
      urlCode = new URLSearchParams(window.location.search).get("kode") || "";
    } catch {
      urlCode = "";
    }

    if (urlCode) {
      if (inputEl) inputEl.value = urlCode.trim().toUpperCase();
      verifyAccessCode(urlCode, { silent: false });
      return;
    }

    // Cek sesi tersimpan di perangkat ini
    let savedCode = "";
    try {
      savedCode = localStorage.getItem(LICENSE_CODE_KEY) || "";
    } catch {
      savedCode = "";
    }

    if (savedCode) {
      if (inputEl) inputEl.value = savedCode;
      verifyAccessCode(savedCode, { silent: true, allowOfflineFallback: true });
    } else {
      lockPortal(false);
    }
  }

  function splitElementWords(node) {
    const out = [];
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            out.push(document.createTextNode(part));
          } else {
            const mask = document.createElement("span");
            mask.className = "word-mask";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.textContent = part;
            mask.appendChild(inner);
            out.push(mask);
          }
        });
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const clone = child.cloneNode(false);
        splitElementWords(child).forEach((sub) => clone.appendChild(sub));
        out.push(clone);
      }
    });
    return out;
  }

  function revealWordsInScope(scopeEl) {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !window.gsap || !scopeEl) return;
    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    scopeEl.querySelectorAll("[data-word-reveal]").forEach((heading) => {
      if (heading.closest(".hidden")) return;
      if (heading.dataset.wordSplit !== "1") {
        const fragments = splitElementWords(heading);
        heading.innerHTML = "";
        fragments.forEach((f) => heading.appendChild(f));
        heading.dataset.wordSplit = "1";
      }
      if (heading.dataset.wordAnimated === "1") return;
      heading.dataset.wordAnimated = "1";

      const words = heading.querySelectorAll(".word-inner");
      if (words.length === 0) return;

      const isTopHero = Boolean(
        heading.closest(".license-gate-band") || heading.closest(".portal-hero-band")
      );
      if (isTopHero || !window.ScrollTrigger) {
        gsap.fromTo(
          words,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.62, stagger: 0.045, ease: "power3.out", delay: 0.06 }
        );
      } else {
        gsap.fromTo(
          words,
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.58,
            stagger: 0.045,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 98%",
              once: true,
            },
          }
        );
      }
    });
  }

  function initPortalScrollAndMotion() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced && window.Lenis) {
      lenisInstance = new window.Lenis({
        duration: 1.05,
        smoothWheel: true,
        syncTouch: false,
      });
      if (window.gsap && window.ScrollTrigger) {
        lenisInstance.on("scroll", window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }

      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
          const href = anchor.getAttribute("href");
          if (!href || href === "#" || href === "#locked") return;
          const target = document.querySelector(href);
          if (!target) return;
          e.preventDefault();
          if (target.closest(".hidden")) {
            scrollToTarget("#license-gate");
            const codeInp = el("license-code-input");
            if (codeInp) setTimeout(() => codeInp.focus(), 350);
            showToast("Masukkan kode aksesmu dulu untuk membuka bagian ini");
            return;
          }
          scrollToTarget(target);
          if (href === "#license-gate") {
            const codeInp = el("license-code-input");
            if (codeInp) setTimeout(() => codeInp.focus(), 350);
          }
        });
      });
    }

    const header = document.querySelector(".site-header");
    const inner = document.querySelector(".header-inner");
    const glint = document.querySelector(".glass-glint");
    if (header && inner) {
      const syncScrollState = () => {
        header.classList.toggle("is-scrolled", window.scrollY > 20);
      };
      window.addEventListener("scroll", syncScrollState, { passive: true });
      if (lenisInstance) lenisInstance.on("scroll", syncScrollState);
      syncScrollState();

      if (glint && !prefersReduced) {
        inner.addEventListener("pointermove", (e) => {
          const rect = inner.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          glint.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
          glint.style.opacity = "1";
        });
        inner.addEventListener("pointerleave", () => {
          glint.style.opacity = "0";
        });
      }
    }

    revealWordsInScope(document.body);

    if (!prefersReduced && window.Motion && window.Motion.hover) {
      const { animate, hover } = window.Motion;
      hover(".tut-step-btn, .dl-box, .guide-step-card, .calc-inputs, .calc-output, .fc-card, .license-gate-card", (element) => {
        animate(element, { y: -3 }, { duration: 0.2, ease: [0.22, 1, 0.36, 1] });
        return () => {
          animate(element, { y: 0 }, { duration: 0.22, ease: [0.22, 1, 0.36, 1] });
        };
      });
    }
  }

  function initProTutorialAnimation() {
    const section = el("pro-tutorial-section");
    const showcase = el("pro-tutorial-showcase");
    const viewport = showcase ? showcase.querySelector(".tut-viewport") : null;
    const canvas = showcase ? showcase.querySelector(".tut-canvas") : null;
    const rippleEl = showcase ? showcase.querySelector(".tut-ripple") : null;
    const captionEl = el("pro-tut-caption");
    const statePill = el("pro-tut-play-state");
    const cursorEl = el("pro-tut-cursor");
    const stepBtns = section ? [...section.querySelectorAll("[data-ptut-step]")] : [];
    const panes = [el("ptut-pane-0"), el("ptut-pane-1"), el("ptut-pane-2")].filter(Boolean);
    if (!showcase || !viewport || !canvas || stepBtns.length === 0 || panes.length < 3) return;

    const LOGICAL_WIDTH = 800;
    let currentScale = 1;

    function syncCanvasScale() {
      const w = viewport.clientWidth || LOGICAL_WIDTH;
      currentScale = w / LOGICAL_WIDTH;
      canvas.style.transform = `scale(${currentScale.toFixed(5)})`;
    }

    syncCanvasScale();
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(syncCanvasScale);
      ro.observe(viewport);
    }
    window.addEventListener("resize", syncCanvasScale, { passive: true });

    const captions = [
      "Langkah 1: unduh template Word margin 4-4-3-3 dan pantau progres revisi dosen sampai 100% siap ACC.",
      "Langkah 2: pilih situasi bimbingan, lalu pesan WhatsApp yang sopan untuk dosen langsung siap dikirim.",
      "Langkah 3: latih 50 kartu tanya jawab penguji dan nyalakan timer 10 menit yang menyorot skrip tiap slide.",
    ];

    let masterTl = null;
    let isVisible = true;
    let pausedByWorkbench = false;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function syncPlayStateUI() {
      const paused = prefersReduced || pausedByWorkbench || !isVisible;
      showcase.classList.toggle("is-paused", paused);
      if (statePill) {
        statePill.classList.toggle("is-paused", paused);
        statePill.textContent = pausedByWorkbench
          ? "Dijeda di ruang latihan"
          : prefersReduced
          ? "Mode tenang"
          : "Berjalan otomatis";
      }
    }

    function activateStepUI(idx) {
      stepBtns.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panes.forEach((p, i) => {
        p.classList.toggle("active", i === idx);
      });
      if (captionEl) captionEl.textContent = captions[idx] || "";
    }

    function getTargetCoords(targetKey, fallbackX, fallbackY) {
      const target = canvas.querySelector(`[data-ptut-target="${targetKey}"]`);
      if (!target) return { x: fallbackX, y: fallbackY, el: null };
      const cRect = canvas.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const s = currentScale || 1;
      if (cRect.width > 0 && tRect.width > 0) {
        const cx = (tRect.left - cRect.left + tRect.width * 0.5) / s;
        const cy = (tRect.top - cRect.top + tRect.height * 0.54) / s;
        return { x: cx, y: cy, el: target };
      }
      return { x: fallbackX, y: fallbackY, el: target };
    }

    function addClickPulse(tl, coords, atTime) {
      if (!window.gsap) return;
      if (cursorEl) {
        tl.to(cursorEl, { scale: 0.88, duration: 0.09, ease: "power2.in" }, atTime);
        tl.to(cursorEl, { scale: 1, duration: 0.16, ease: "back.out(2)" }, atTime + 0.09);
      }
      if (coords.el) {
        tl.to(coords.el, { scale: 0.92, duration: 0.09, ease: "power2.in" }, atTime);
        tl.to(coords.el, { scale: 1, duration: 0.18, ease: "back.out(2)" }, atTime + 0.09);
      }
      if (rippleEl) {
        tl.set(rippleEl, { x: coords.x, y: coords.y, scale: 0.25, opacity: 0.9 }, atTime);
        tl.to(
          rippleEl,
          { scale: 1.55, opacity: 0, duration: 0.44, ease: "power2.out" },
          atTime + 0.02
        );
      }
    }

    function setStaticResolvedState(idx) {
      activateStepUI(idx);
      panes.forEach((p, i) => {
        p.style.opacity = i === idx ? "1" : "0";
        p.style.visibility = i === idx ? "visible" : "hidden";
      });
      if (cursorEl) cursorEl.style.opacity = "0";
      if (rippleEl) rippleEl.style.opacity = "0";
    }

    function buildMasterTimeline() {
      if (prefersReduced || !window.gsap) {
        setStaticResolvedState(0);
        return;
      }

      const gsap = window.gsap;
      syncCanvasScale();

      const fills = stepBtns.map((b) => b.querySelector(".tut-step-fill"));
      const [p0, p1, p2] = panes;

      // Scene 0 nodes
      const accPct = el("ptut-acc-pct");
      const accBar = el("ptut-acc-bar");
      const statusPill = el("ptut-status-pill");
      const toast0 = el("ptut-toast-0");
      const tDlWord = getTargetCoords("dl-word", 312, 134);
      const tMarkDone = getTargetCoords("mark-done", 718, 392);

      // Scene 1 nodes
      const scenAcc = el("ptut-scen-acc");
      const waBubble = el("ptut-wa-bubble");
      const toast1 = el("ptut-toast-1");
      const tPickAcc = getTargetCoords("pick-acc", 190, 316);
      const tSendWa = getTargetCoords("send-wa", 698, 408);

      // Scene 2 nodes
      const fcAns = el("ptut-fc-ans");
      const revealBtn = el("ptut-reveal-btn");
      const masterBadge = el("ptut-master-badge");
      const timerNum = el("ptut-timer-num");
      const slideStatus = el("ptut-slide-status");
      const timerBar = el("ptut-timer-bar");
      const slideActive = el("ptut-slide-active");
      const liveTag = el("ptut-live-tag");
      const tRevealQa = getTargetCoords("reveal-qa", 90, 408);
      const tPlayTimer = getTargetCoords("play-timer", 726, 152);

      const tl = gsap.timeline({ repeat: -1 });
      masterTl = tl;

      // CHAPTER 0: WORD 4-4-3-3 & EXCEL TRACKER (0.00s -> 5.20s)
      const T0 = 0;
      tl.addLabel("step0", T0);
      tl.call(
        () => {
          activateStepUI(0);
          if (accPct) accPct.textContent = "67% siap ACC";
          if (statusPill) {
            statusPill.textContent = "Proses";
            statusPill.classList.remove("is-done");
          }
        },
        null,
        T0
      );
      tl.set(p0, { autoAlpha: 1 }, T0);
      tl.set([p1, p2], { autoAlpha: 0 }, T0);
      tl.set(fills, { width: "0%" }, T0);
      if (rippleEl) tl.set(rippleEl, { opacity: 0, scale: 0.25 }, T0);
      if (cursorEl) tl.set(cursorEl, { opacity: 1, scale: 1, x: 170, y: 250 }, T0);
      if (accBar) tl.set(accBar, { width: "67%" }, T0);
      if (toast0) tl.set(toast0, { opacity: 0, y: 12, scale: 0.96 }, T0);

      if (fills[0]) tl.to(fills[0], { width: "100%", duration: 5.2, ease: "none" }, T0);
      tl.to(cursorEl, { x: tDlWord.x - 4, y: tDlWord.y - 3, duration: 0.62, ease: "power2.inOut" }, T0 + 0.16);
      addClickPulse(tl, tDlWord, T0 + 0.80);

      tl.to(cursorEl, { x: tMarkDone.x - 4, y: tMarkDone.y - 3, duration: 0.72, ease: "power2.inOut" }, T0 + 1.18);
      addClickPulse(tl, tMarkDone, T0 + 1.92);
      tl.call(
        () => {
          if (statusPill) {
            statusPill.textContent = "Selesai";
            statusPill.classList.add("is-done");
          }
          if (accPct) accPct.textContent = "100% siap ACC";
        },
        null,
        T0 + 2.04
      );
      if (accBar) tl.to(accBar, { width: "100%", duration: 0.55, ease: "power2.out" }, T0 + 2.04);
      if (toast0) {
        tl.to(toast0, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "back.out(1.5)" }, T0 + 2.24);
      }
      tl.to(cursorEl, { x: tMarkDone.x - 118, y: tMarkDone.y - 52, duration: 0.52, ease: "power2.out" }, T0 + 2.60);

      // CHAPTER 1: CHAT WA DOSEN SOPAN (5.20s -> 10.40s)
      const T1 = 5.2;
      tl.addLabel("step1", T1);
      tl.call(
        () => {
          activateStepUI(1);
          if (scenAcc) scenAcc.classList.remove("is-picked");
        },
        null,
        T1
      );
      tl.set(p1, { autoAlpha: 1 }, T1);
      tl.set([p0, p2], { autoAlpha: 0 }, T1);
      tl.set(fills, { width: "0%" }, T1);
      if (cursorEl) tl.set(cursorEl, { x: 185, y: 195, scale: 1 }, T1);
      if (waBubble) tl.set(waBubble, { opacity: 0, y: 10, scale: 0.98 }, T1);
      if (toast1) tl.set(toast1, { opacity: 0, y: 12, scale: 0.96 }, T1);

      if (fills[1]) tl.to(fills[1], { width: "100%", duration: 5.2, ease: "none" }, T1);
      tl.to(cursorEl, { x: tPickAcc.x - 4, y: tPickAcc.y - 3, duration: 0.62, ease: "power2.inOut" }, T1 + 0.16);
      addClickPulse(tl, tPickAcc, T1 + 0.80);
      tl.call(() => scenAcc && scenAcc.classList.add("is-picked"), null, T1 + 0.90);
      if (waBubble) {
        tl.to(waBubble, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: "power3.out" }, T1 + 0.96);
      }

      tl.to(cursorEl, { x: tSendWa.x - 4, y: tSendWa.y - 3, duration: 0.72, ease: "power2.inOut" }, T1 + 1.88);
      addClickPulse(tl, tSendWa, T1 + 2.62);
      if (toast1) {
        tl.to(toast1, { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "back.out(1.5)" }, T1 + 2.76);
      }
      tl.to(cursorEl, { x: tSendWa.x - 130, y: tSendWa.y - 48, duration: 0.52, ease: "power2.out" }, T1 + 3.05);

      // CHAPTER 2: 50 KARTU FOKUS & TIMER 10 MENIT (10.40s -> 15.80s)
      const T2 = 10.4;
      tl.addLabel("step2", T2);
      tl.call(
        () => {
          activateStepUI(2);
          if (revealBtn) revealBtn.textContent = "Buka jawaban";
          if (timerNum) timerNum.textContent = "05:45";
          if (slideStatus) slideStatus.textContent = "Siap mulai latihan";
          if (slideActive) slideActive.classList.remove("is-live");
          if (liveTag) liveTag.textContent = "05.45 - 07.30";
        },
        null,
        T2
      );
      tl.set(p2, { autoAlpha: 1 }, T2);
      tl.set([p0, p1], { autoAlpha: 0 }, T2);
      tl.set(fills, { width: "0%" }, T2);
      if (cursorEl) tl.set(cursorEl, { x: 180, y: 240, scale: 1 }, T2);
      if (fcAns) tl.set(fcAns, { opacity: 0, y: 8 }, T2);
      if (masterBadge) tl.set(masterBadge, { opacity: 0.4 }, T2);
      if (timerBar) tl.set(timerBar, { width: "42%" }, T2);

      if (fills[2]) tl.to(fills[2], { width: "100%", duration: 5.4, ease: "none" }, T2);
      tl.to(cursorEl, { x: tRevealQa.x - 4, y: tRevealQa.y - 3, duration: 0.62, ease: "power2.inOut" }, T2 + 0.16);
      addClickPulse(tl, tRevealQa, T2 + 0.80);
      tl.call(() => {
        if (revealBtn) revealBtn.textContent = "Jawaban terbuka";
      }, null, T2 + 0.90);
      if (fcAns) tl.to(fcAns, { opacity: 1, y: 0, duration: 0.38, ease: "power3.out" }, T2 + 0.94);
      if (masterBadge) tl.to(masterBadge, { opacity: 1, duration: 0.28 }, T2 + 1.08);

      tl.to(cursorEl, { x: tPlayTimer.x - 4, y: tPlayTimer.y - 3, duration: 0.72, ease: "power2.inOut" }, T2 + 1.85);
      addClickPulse(tl, tPlayTimer, T2 + 2.58);
      tl.call(
        () => {
          if (slideStatus) slideStatus.textContent = "Sedang dibahas: Slide 7";
          if (slideActive) slideActive.classList.add("is-live");
          if (liveTag) liveTag.textContent = "Sedang bicara";
          if (timerNum) timerNum.textContent = "05:44";
        },
        null,
        T2 + 2.70
      );
      if (timerBar) tl.to(timerBar, { width: "50%", duration: 2.3, ease: "none" }, T2 + 2.70);
      tl.call(() => {
        if (timerNum) timerNum.textContent = "05:43";
      }, null, T2 + 3.55);
      tl.call(() => {
        if (timerNum) timerNum.textContent = "05:42";
      }, null, T2 + 4.40);
      tl.to(cursorEl, { x: tPlayTimer.x - 108, y: tPlayTimer.y + 44, duration: 0.52, ease: "power2.out" }, T2 + 2.95);
      tl.set({}, {}, 15.8);
    }

    function syncPlaybackState() {
      syncPlayStateUI();
      if (!masterTl) return;
      if (prefersReduced || pausedByWorkbench || !isVisible) {
        masterTl.pause();
      } else {
        masterTl.play();
      }
    }

    function setWorkbenchPaused(paused) {
      if (pausedByWorkbench === paused) return;
      pausedByWorkbench = paused;
      syncPlaybackState();
    }

    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ptutStep) || 0;
        pausedByWorkbench = false;
        if (masterTl) {
          activateStepUI(idx);
          masterTl.play(`step${idx}`);
          syncPlayStateUI();
        } else {
          setStaticResolvedState(idx);
        }
      });
    });

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          syncPlaybackState();
        },
        { threshold: 0.15 }
      );
      obs.observe(showcase);
    }

    const wbEl = el("workbench");
    if (wbEl && window.gsap && window.ScrollTrigger) {
      window.ScrollTrigger.create({
        trigger: wbEl,
        start: "top 45%",
        onEnter: () => {
          if (!wbEl.closest(".hidden") && window.scrollY > 80) setWorkbenchPaused(true);
        },
        onLeaveBack: () => setWorkbenchPaused(false),
      });
    }

    buildMasterTimeline();
    syncPlayStateUI();
  }

  function init() {
    initTheme();
    initPortalGuide();
    initPortalScrollAndMotion();
    initProTutorialAnimation();
    initLicenseGate();

    const sel = el("chat-scenario");
    sel.innerHTML = CHAT_SCENARIOS.map(
      (s) => `<option value="${s.id}">${escapeHtml(s.label)}</option>`
    ).join("");

    loadSavedState();

    const hashTab = window.location.hash.replace("#", "");
    if (["chat", "flashcard", "slides"].includes(hashTab)) {
      switchPortalTab(hashTab, false);
    }

    const tabBtns = [...document.querySelectorAll(".tab-btn")];
    tabBtns.forEach((b, idx) => {
      b.addEventListener("click", () => switchPortalTab(b.dataset.ptab, true));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") {
          const next = tabBtns[(idx + 1) % tabBtns.length];
          next.focus();
          switchPortalTab(next.dataset.ptab, true);
        } else if (e.key === "ArrowLeft") {
          const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
          prev.focus();
          switchPortalTab(prev.dataset.ptab, true);
        }
      });
    });

    document.querySelectorAll("[data-mbn-ptab]").forEach((b) => {
      b.addEventListener("click", () => {
        switchPortalTab(b.dataset.mbnPtab, true);
        scrollToTarget("#workbench");
      });
    });

    el("mbn-btn-downloads").addEventListener("click", () => {
      scrollToTarget("#downloads-section");
    });

    ["chat-nama", "chat-nim", "chat-dosen", "chat-bab", "chat-scenario", "chat-wa"].forEach((id) => {
      el(id).addEventListener("input", renderChat);
      el(id).addEventListener("change", renderChat);
    });
    el("chat-output").addEventListener("input", updateChatCharCount);

    document.querySelectorAll(".dl-trigger").forEach((link) => {
      link.addEventListener("click", () => {
        const label = link.getAttribute("data-download-label") || "File";
        showToast(`Mengunduh: ${label}`);
      });
    });

    el("btn-qa-mode-list").addEventListener("click", () => {
      qaViewMode = "list";
      el("btn-qa-mode-list").classList.add("active");
      el("btn-qa-mode-focus").classList.remove("active");
      renderQA();
    });

    el("btn-qa-mode-focus").addEventListener("click", () => {
      qaViewMode = "focus";
      focusRevealed = false;
      el("btn-qa-mode-focus").classList.add("active");
      el("btn-qa-mode-list").classList.remove("active");
      renderQA();
    });

    el("btn-fc-reveal").addEventListener("click", () => {
      focusRevealed = !focusRevealed;
      renderFocusCard(getFilteredQAs());
    });

    el("btn-fc-master").addEventListener("click", () => {
      const filtered = getFilteredQAs();
      const item = filtered[focusPos];
      if (!item) return;
      if (masteredSet.has(item.idx)) masteredSet.delete(item.idx);
      else masteredSet.add(item.idx);
      saveMastered();
      renderQA();
      showToast(masteredSet.has(item.idx) ? "Ditandai sudah dikuasai" : "Tanda dikuasai dibatalkan");
    });

    el("btn-fc-prev").addEventListener("click", () => {
      const filtered = getFilteredQAs();
      if (filtered.length <= 1) return;
      focusPos = (focusPos - 1 + filtered.length) % filtered.length;
      focusRevealed = false;
      renderFocusCard(filtered);
    });

    el("btn-fc-next").addEventListener("click", () => {
      const filtered = getFilteredQAs();
      if (filtered.length <= 1) return;
      focusPos = (focusPos + 1) % filtered.length;
      focusRevealed = false;
      renderFocusCard(filtered);
    });

    el("btn-timer-toggle").addEventListener("click", () => {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
        setTimerIcons(false);
      } else {
        setTimerIcons(true);
        if (secondsLeft === 600) updateTimerUI();
        timerInterval = setInterval(() => {
          if (secondsLeft > 0) {
            secondsLeft -= 1;
            updateTimerUI();
          } else {
            clearInterval(timerInterval);
            timerInterval = null;
            setTimerIcons(false);
            showToast("Waktu latihan 10 menit selesai!");
          }
        }, 1000);
      }
    });

    el("btn-timer-reset").addEventListener("click", () => {
      clearInterval(timerInterval);
      timerInterval = null;
      secondsLeft = 600;
      setTimerIcons(false);
      updateTimerUI();
      showToast("Timer direset ke 10:00");
    });

    el("btn-copy-chat").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(el("chat-output").value);
        showToast("Pesan berhasil disalin");
      } catch {
        showToast("Gagal menyalin otomatis");
      }
    });

    el("btn-open-wa").addEventListener("click", () => {
      const rawPhone = el("chat-wa").value.replace(/[^0-9]/g, "");
      const normPhone = rawPhone.startsWith("0") ? `62${rawPhone.slice(1)}` : rawPhone;
      const encoded = encodeURIComponent(el("chat-output").value);
      const url = normPhone
        ? `https://wa.me/${normPhone}?text=${encoded}`
        : `https://wa.me/?text=${encoded}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });

    document.querySelectorAll(".qfilter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentQBab = btn.dataset.qbab;
        focusPos = 0;
        focusRevealed = false;
        document.querySelectorAll(".qfilter-btn").forEach((x) => {
          x.classList.toggle("active", x.dataset.qbab === currentQBab);
        });
        renderQA();
      });
    });

    el("qa-search").addEventListener("input", () => {
      focusPos = 0;
      focusRevealed = false;
      renderQA();
    });
    el("slide-judul").addEventListener("input", renderSlides);

    el("btn-copy-slides").addEventListener("click", async () => {
      const judul = el("slide-judul").value.trim() || "[Judul Skripsi Lengkap Anda]";
      const fullText = SLIDE_TEMPLATES.map(
        ([title, time, , , fn]) => `${title} (${time})\n"${fn(judul)}"`
      ).join("\n\n");
      try {
        await navigator.clipboard.writeText(fullText);
        showToast("Skrip presentasi 10 menit disalin");
      } catch {
        showToast("Gagal menyalin otomatis");
      }
    });

    renderChat();
    renderQA();
    updateTimerUI();
  }

  init();
})();
