import type { JournalArticle } from "@/types";

// Adapted from the author's papers and approved Journal drafts.
// No publication dates, experiment results, or PDF attachments are inferred.
export const journalArticles: JournalArticle[] = [
  {
    slug: "gagasan-laba-pintar",
    title: "Omzet Bukan Laba: Gagasan di Balik Laba Pintar",
    category: "Gagasan Produk",
    status: "Paper terpilih",
    statusNote: "Paper individu yang lolos seleksi Konferensi Pemuda Nasional. Tulisan ini berfokus pada gagasan produknya, bukan publikasi jurnal atau prosiding.",
    contribution: "Penulisan paper individu",
    tags: ["PWA", "UMKM", "Unit Economics"],
    visual: "product",
    excerpt: "Mengapa uang hasil penjualan belum tentu mencerminkan keuntungan? Catatan tentang dasar gagasan Laba Pintar, perhitungan biaya per produk, dan upaya membuat pemahaman keuangan lebih mudah diakses pelaku UMKM.",
    achievement: {
      title: "500 paper terpilih se-Indonesia",
      description: "Salah satu dari 500 paper terpilih pada Konferensi Pemuda Nasional, dalam seleksi yang diikuti lebih dari 2.000 pendaftar.",
    },
    relatedProject: {
      slug: "laba-pintar",
      title: "Case study Laba Pintar",
    },
    sections: [
      {
        id: "uang-masuk-dan-keuntungan",
        title: "Uang masuk belum tentu keuntungan",
        paragraphs: [
          "Laba Pintar berangkat dari pertanyaan sederhana: ketika sebuah usaha menerima uang dari penjualan, berapa bagian yang benar-benar menjadi laba?",
          "Omzet menunjukkan nilai penjualan, bukan keuntungan bersih. Untuk memahami keuntungan, pelaku usaha perlu memperhitungkan biaya yang berkaitan dengan produk dan operasionalnya. Biaya bahan mungkin mudah terlihat, sementara kemasan, pemakaian energi, atau penyusutan peralatan dapat terlewat dalam perhitungan.",
          "Persoalan inilah yang saya angkat dalam paper Laba Pintar. Fokusnya bukan membuat generalisasi tentang semua UMKM, melainkan merumuskan alat bantu bagi pelaku usaha yang ingin memahami struktur biayanya dengan lebih terarah.",
        ],
      },
      {
        id: "biaya-per-produk",
        title: "Memulai dari biaya per produk",
        paragraphs: [
          "Salah satu titik perhatian dalam gagasan ini adalah perbedaan satuan pembelian dan penjualan. Bahan dapat dibeli secara grosir, tetapi dipakai dalam porsi yang lebih kecil untuk setiap produk. Tanpa konversi satuan yang tepat, perkiraan biaya per produk bisa menjadi keliru.",
          "Melalui konsep konversi biaya dan perhitungan harga pokok, Laba Pintar diarahkan untuk membantu pengguna menghubungkan pengeluaran bahan dengan unit produk yang dijual. Dari sana, pengguna dapat meninjau kembali perkiraan harga jual dan margin yang diinginkan.",
          "Angka hasil perhitungan tetap bergantung pada kelengkapan dan ketepatan data yang dimasukkan. Aplikasi tidak dapat menggantikan pencatatan biaya yang benar atau menjamin bahwa sebuah usaha akan memperoleh keuntungan.",
        ],
      },
      {
        id: "pendekatan-pwa",
        title: "Mengapa mempertimbangkan PWA?",
        paragraphs: [
          "Paper ini menggunakan pendekatan Progressive Web App atau PWA. Pertimbangannya adalah akses melalui web, kebutuhan instalasi yang ringan, serta kemungkinan merancang pengalaman penggunaan yang tetap berguna ketika koneksi terbatas.",
          "Kemampuan offline bukan sesuatu yang otomatis diperoleh hanya karena sebuah aplikasi disebut PWA. Kemampuan tersebut harus dibangun dan diuji sesuai fungsi yang ingin tersedia tanpa jaringan. Dalam gagasan Laba Pintar, akses ringan dan ketahanan terhadap koneksi menjadi kebutuhan desain yang perlu diperhatikan.",
          "Paper juga membahas penyimpanan riwayat di perangkat pengguna. Penyimpanan lokal dapat mengurangi ketergantungan pada server untuk data tertentu, tetapi bukan jaminan keamanan atau pencadangan. Risiko kehilangan data perangkat dan akses pada perangkat bersama tetap perlu dipikirkan.",
        ],
      },
      {
        id: "alat-hitung-dan-belajar",
        title: "Alat hitung sekaligus ruang belajar",
        paragraphs: [
          "Hal yang ingin saya tekankan bukan hanya angka akhir. Alur perhitungan juga dapat menjadi sarana untuk memahami mengapa suatu biaya perlu dimasukkan dan bagaimana perubahan biaya memengaruhi perkiraan margin.",
          "Dengan sudut pandang ini, teknologi berperan sebagai pendamping pengambilan keputusan. Pengguna tetap perlu mempertimbangkan kondisi pasar, kemampuan membeli pelanggan, dan keadaan usahanya sendiri.",
        ],
      },
      {
        id: "pencapaian-dan-langkah-berikutnya",
        title: "Pencapaian dan langkah berikutnya",
        paragraphs: [
          "Paper Laba Pintar termasuk salah satu dari 500 paper terpilih se-Indonesia pada Konferensi Pemuda Nasional, dalam seleksi yang diikuti lebih dari 2.000 pendaftar.",
          "Bagi saya, pencapaian tersebut menjadi dorongan untuk melanjutkan gagasan. Namun, keberhasilan seleksi berbeda dari pembuktian dampak produk. Untuk mengetahui manfaatnya bagi pelaku usaha, tetap diperlukan pengujian penggunaan dan evaluasi yang terdokumentasi.",
          "Catatan ini membahas pemikiran di balik Laba Pintar. Pembahasan tentang pengerjaan aplikasi dapat ditempatkan secara terpisah pada case study proyek, sehingga keduanya saling melengkapi dan tidak sekadar mengulang isi yang sama.",
        ],
      },
    ],
  },
  {
    slug: "rancangan-mobilenetv3-clahe-daun-jagung",
    title: "Merancang Klasifikasi Penyakit Daun Jagung dengan MobileNetV3 dan CLAHE",
    category: "Riset",
    status: "Rancangan penelitian",
    statusNote: "Masih tahap rancangan. Belum menyajikan hasil eksperimen atau angka performa model; pengembangan metode di bawah merupakan rencana yang perlu diuji.",
    contribution: "Penyusunan rancangan penelitian individu",
    tags: ["Computer Vision", "MobileNetV3", "CLAHE"],
    visual: "research",
    excerpt: "Rancangan penelitian untuk mengeksplorasi klasifikasi citra daun jagung menggunakan MobileNetV3 dan prapemrosesan CLAHE. Fokusnya adalah masalah citra lapangan, alasan pemilihan metode, dan rencana evaluasi, bukan hasil model yang sudah selesai.",
    sections: [
      {
        id: "citra-di-lapangan",
        title: "Berangkat dari kondisi citra di lapangan",
        paragraphs: [
          "Foto daun yang diambil di lahan pertanian tidak selalu memiliki kondisi visual yang seragam. Cahaya matahari, bayangan, sudut pengambilan, dan latar belakang dapat mengubah tampilan citra. Pola penyakit juga dapat terlihat berbeda pada tahap perkembangan yang berbeda.",
          "Dalam rancangan penelitian ini, saya ingin mengeksplorasi klasifikasi citra daun jagung yang mencakup daun sehat serta beberapa kategori penyakit, yaitu hawar daun, karat daun, dan bercak daun. Pengumpulan data dan keandalan labelnya menjadi bagian penting yang harus dipersiapkan, bukan dianggap telah selesai.",
          "Tujuan awalnya adalah menyusun pendekatan yang dapat diuji secara terukur. Sistem klasifikasi citra yang direncanakan bukan pengganti diagnosis ahli atau dasar tunggal pengambilan keputusan pertanian.",
        ],
      },
      {
        id: "memilih-mobilenetv3",
        title: "Mengapa MobileNetV3?",
        paragraphs: [
          "Pemilihan model tidak hanya berkaitan dengan akurasi. Kebutuhan komputasi, ukuran model, dan kecepatan inferensi juga penting, terutama jika pendekatannya kelak ingin digunakan pada perangkat dengan sumber daya terbatas.",
          "MobileNetV3 saya pilih sebagai kandidat arsitektur untuk dieksplorasi karena orientasinya pada efisiensi. Namun, karakteristik tersebut belum membuktikan bahwa model yang akan saya bangun pasti cepat atau akurat pada dataset daun jagung. Performa akhirnya harus diukur pada konfigurasi dan perangkat pengujian yang jelas.",
          "Rancangan ini juga belum menetapkan klaim bahwa arsitektur tertentu selalu lebih baik daripada model lain. Perbandingan yang adil memerlukan data, prosedur pelatihan, dan kriteria evaluasi yang sebanding.",
        ],
      },
      {
        id: "hipotesis-clahe",
        title: "Peran CLAHE sebagai hipotesis",
        paragraphs: [
          "CLAHE atau Contrast Limited Adaptive Histogram Equalization merupakan teknik untuk menyesuaikan kontras lokal citra. Dalam rancangan ini, CLAHE dipertimbangkan sebagai tahap prapemrosesan sebelum citra digunakan oleh model.",
          "Hipotesis yang ingin saya uji adalah apakah penyesuaian kontras tersebut membantu model mengenali pola visual yang relevan pada daun. Hasilnya tidak boleh diasumsikan sejak awal. Pada kondisi tertentu, perubahan kontras juga dapat menonjolkan noise atau mengubah informasi citra dengan cara yang tidak membantu klasifikasi.",
          "Karena itu, manfaat CLAHE perlu diperiksa melalui eksperimen, bukan dinyatakan sebagai peningkatan akurasi yang sudah terbukti dalam penelitian ini.",
        ],
      },
      {
        id: "rencana-evaluasi",
        title: "Rencana pengumpulan dan evaluasi data",
        paragraphs: [
          "Rancangan awal mencakup pengumpulan citra dari kondisi lapangan, pengorganisasian kategori, penerapan prapemrosesan, pelatihan model, serta evaluasi akurasi dan waktu inferensi.",
          "Sebagai pengembangan rancangan, pembandingan model dengan dan tanpa CLAHE dapat membantu memisahkan pengaruh prapemrosesan dari pengaruh arsitektur. Pengaturan pelatihan dan data evaluasinya perlu dibuat sebanding agar perbedaannya dapat ditafsirkan dengan lebih hati-hati.",
          "Pemisahan data juga perlu mempertimbangkan foto yang sangat mirip atau berasal dari objek daun yang sama. Jika foto-foto tersebut tersebar pada data latih dan data uji, hasil evaluasi bisa terlihat lebih baik daripada kemampuan model menghadapi citra baru.",
          "Selain akurasi keseluruhan, peninjauan kesalahan per kategori dapat menjadi bahan evaluasi tambahan. Hal ini dapat membantu melihat kategori penyakit mana yang sulit dibedakan, tanpa menutupi kelemahan model melalui satu angka ringkasan.",
        ],
      },
      {
        id: "status-rancangan",
        title: "Posisi penelitian saat ini",
        paragraphs: [
          "Tulisan ini merekam rancangan penelitian, bukan laporan hasil eksperimen. Belum ada angka akurasi, waktu inferensi, jumlah citra, atau peningkatan performa yang saya sajikan sebagai hasil.",
          "Nilai yang ingin saya tunjukkan pada tahap ini adalah proses merumuskan masalah, memilih pendekatan yang masuk akal, dan menyusun cara untuk menguji dugaan secara terbuka. Rancangan ini masih dapat berubah setelah persiapan data dan peninjauan referensi lebih lanjut.",
        ],
      },
    ],
  },
  {
    slug: "simulasi-segmentasi-jaringan-vlan",
    title: "Memahami Segmentasi Jaringan melalui Simulasi VLAN",
    category: "Catatan Teknis",
    status: "Simulasi dijalankan",
    statusNote: "Simulasi individu telah dijalankan menggunakan Cisco Packet Tracer. Hasil yang dibahas berasal dari laporan simulasi, bukan pengujian perangkat fisik.",
    contribution: "Pengerjaan simulasi dan laporan individu",
    tags: ["Networking", "VLAN", "Packet Tracer"],
    visual: "network",
    excerpt: "Catatan dari simulasi konektivitas dasar dan pemisahan perangkat menggunakan VLAN 10 dan VLAN 20. Membahas konfigurasi, hasil ping yang didokumentasikan, serta batas kesimpulan yang dapat diambil dari percobaan tersebut.",
    sections: [
      {
        id: "jaringan-fisik-dan-logis",
        title: "Terhubung secara fisik belum tentu satu jaringan logis",
        paragraphs: [
          "Dua komputer dapat terhubung ke perangkat switch yang sama, tetapi tidak otomatis berada dalam satu jaringan logis. VLAN memungkinkan pengelompokan port menjadi broadcast domain yang terpisah pada infrastruktur switching.",
          "Untuk mempelajari perbedaan tersebut, saya menjalankan simulasi menggunakan Cisco Packet Tracer. Laporan membandingkan skenario konektivitas dasar tanpa segmentasi VLAN tambahan dengan skenario pemisahan perangkat ke VLAN yang berbeda.",
          "Tujuannya adalah memahami perilaku konektivitas pada konfigurasi yang diuji. Simulasi ini bukan pengukuran performa switch fisik atau audit keamanan jaringan secara menyeluruh.",
        ],
      },
      {
        id: "dua-skenario",
        title: "Menyusun dua skenario",
        paragraphs: [
          "Pada skenario pertama, dua perangkat mahasiswa berada pada jaringan dasar yang dapat saling berkomunikasi. Skenario ini digunakan untuk mengamati konektivitas tanpa pemisahan VLAN tambahan.",
          "Pada skenario kedua, perangkat yang diberi nama PC Dekan dan PC Kaprodi ditempatkan pada VLAN berbeda. Port Fa0/1 dimasukkan ke VLAN 10, sedangkan port Fa0/2 dimasukkan ke VLAN 20.",
          "Laporan menggunakan alamat statis dari rentang 192.168.1.0/24. Penggunaan satu subnet pada dua VLAN tersebut merupakan bagian dari konfigurasi percobaan, bukan rekomendasi desain jaringan produksi.",
        ],
      },
      {
        id: "hasil-pengujian",
        title: "Hasil pengujian yang didokumentasikan",
        paragraphs: [
          "Setelah konfigurasi dilakukan, saya menguji konektivitas menggunakan ping. Laporan mencatat hasil berikut. Angka tersebut merupakan hasil yang dicatat pada simulasi ini, bukan dasar untuk menyimpulkan latensi, kapasitas, atau tingkat keamanan semua switch managed dan unmanaged.",
        ],
        table: {
          caption: "Hasil ping dalam laporan simulasi",
          columns: ["Skenario", "Hasil yang tercatat", "Paket hilang"],
          rows: [
            ["Konektivitas dasar antara dua PC mahasiswa", "Mendapat balasan ping", "0%"],
            ["PC Dekan pada VLAN 10 menuju PC Kaprodi pada VLAN 20", "Request timed out", "100%"],
          ],
        },
      },
      {
        id: "perubahan-konektivitas",
        title: "Memahami mengapa konektivitas berubah",
        paragraphs: [
          "VLAN membentuk pemisahan broadcast domain. Ketika dua port menjadi anggota VLAN yang berbeda, koneksi pada switch fisik yang sama tidak otomatis membuat perangkat pada kedua port dapat berkomunikasi.",
          "Pada jaringan produksi, setiap VLAN umumnya dipasangkan dengan subnet IP yang berbeda. Jika komunikasi antar-VLAN diperlukan, desainnya perlu mencakup routing pada perangkat Layer 3 dan kebijakan akses yang sesuai. Menambahkan routing bukan berarti semua komunikasi harus dibuka tanpa batas.",
          "Pada percobaan ini, perangkat yang berada pada subnet IP yang sama tetapi terpisah VLAN juga tidak otomatis dapat menemukan satu sama lain melalui mekanisme lokal seperti ARP. Konfigurasi alamat IP dan segmentasi Layer 2 harus dipikirkan bersama.",
        ],
      },
      {
        id: "batas-kesimpulan",
        title: "Hal yang perlu dibaca dengan hati-hati",
        paragraphs: [
          "Switch unmanaged tetap mempelajari MAC address dan dapat meneruskan frame unicast ke port yang sesuai. Jadi, perbedaannya dengan switch managed bukan bahwa perangkat unmanaged selalu menyiarkan semua frame ke seluruh port.",
          "Selain itu, request timed out tidak hanya dapat disebabkan oleh VLAN. Alamat IP yang salah, port yang tidak aktif, kabel, atau kebijakan pemfilteran juga dapat membuat ping gagal. Untuk menyimpulkan penyebabnya, hasil ping perlu dibaca bersama topologi dan konfigurasi yang digunakan.",
          "Karena itu, hasil simulasi saya tempatkan sebagai pembelajaran tentang segmentasi pada skenario tertentu, bukan bukti bahwa jaringan telah aman dari seluruh ancaman.",
        ],
      },
      {
        id: "pelajaran-simulasi",
        title: "Pelajaran dari simulasi",
        paragraphs: [
          "Percobaan ini membantu saya membedakan konektivitas fisik, pengalamatan IP, dan pengelompokan jaringan secara logis. Perubahan konfigurasi VLAN dapat mengubah jalur komunikasi meskipun perangkat tetap terhubung ke switch yang sama.",
          "Pelajaran lainnya adalah pentingnya mendokumentasikan konfigurasi dan membaca hasil pengujian secara proporsional. Hasil yang tidak mendapat balasan tidak selalu berarti perangkat rusak; hasil tersebut perlu ditelusuri sesuai tujuan dan rancangan jaringan yang sedang diuji.",
        ],
      },
    ],
  },
];
