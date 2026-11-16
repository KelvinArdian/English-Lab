import React, { useState, useMemo } from "react";
import {
  Search,
  Mic,
  ArrowLeft,
  Volume2,
  Copy,
  Check,
  Code2,
  Gift,
  Cpu,
  Building2,
  Coffee,
  Plane,
  Users,
  Sun,
  Briefcase,
  Smile,
  ShoppingBag,
  MapPin,
  GraduationCap,
} from "lucide-react";

type Word = {
  id: string;
  word: string;
  topic: string;
  ipa: string;
  meaning: string;
  example: string;
  exampleId: string;
  tip?: string;
};

const RAW_VOCAB: Record<string, [string, string, string][]> = {
  Birthday: [
    ["birthday", "ulang tahun", "/ˈbɜːrθ.deɪ/"],
    ["birth", "kelahiran", "/bɜːrθ/"],
    ["born", "lahir", "/bɔːrn/"],
    ["anniversary", "hari jadi", "/ˌæn.ɪˈvɜːr.sər.i/"],
    ["celebration", "perayaan", "/ˌsel.əˈbreɪ.ʃən/"],
    ["celebrate", "merayakan", "/ˈsel.ə.breɪt/"],
    ["party", "pesta", "/ˈpɑːr.ti/"],
    ["age", "usia", "/eɪdʒ/"],
    ["year", "tahun", "/jɪr/"],
    ["candle", "lilin", "/ˈkæn.dəl/"],
    ["cake", "kue", "/keɪk/"],
    ["wish", "harapan", "/wɪʃ/"],
    ["gift", "hadiah", "/ɡɪft/"],
    ["present", "kado", "/ˈprez.ənt/"],
    ["surprise", "kejutan", "/sərˈpraɪz/"],
    ["invitation", "undangan", "/ˌɪn.vɪˈteɪ.ʃən/"],
    ["guest", "tamu", "/ɡest/"],
    ["host", "tuan rumah", "/hoʊst/"],
    ["hostess", "nyonya rumah", "/ˈhoʊ.stəs/"],
    ["balloon", "balon", "/bəˈluːn/"],
    ["decoration", "dekorasi", "/ˌdek.əˈreɪ.ʃən/"],
    ["banner", "spanduk", "/ˈbæn.ər/"],
    ["confetti", "konfeti", "/kənˈfet.i/"],
    ["song", "lagu", "/sɔːŋ/"],
    ["greeting", "ucapan", "/ˈɡriː.tɪŋ/"],
    ["card", "kartu", "/kɑːrd/"],
    ["date", "tanggal", "/deɪt/"],
    ["month", "bulan", "/mʌnθ/"],
    ["day", "hari", "/deɪ/"],
    ["special", "istimewa", "/ˈspeʃ.əl/"],
    ["memorable", "berkesan", "/ˈmem.ər.ə.bəl/"],
    ["tradition", "tradisi", "/trəˈdɪʃ.ən/"],
    ["custom", "adat", "/ˈkʌs.təm/"],
    ["occasion", "kesempatan", "/əˈkeɪ.ʒən/"],
    ["event", "acara", "/ɪˈvent/"],
    ["joy", "sukacita", "/dʒɔɪ/"],
    ["happiness", "kebahagiaan", "/ˈhæp.i.nəs/"],
    ["fun", "keseruan", "/fʌn/"],
    ["cheer", "sorak-sorai", "/tʃɪr/"],
    ["toast", "bersulang", "/toʊst/"],
    ["blessing", "berkat", "/ˈbles.ɪŋ/"],
    ["memory", "kenangan", "/ˈmem.ər.i/"],
    ["milestone", "tonggak penting", "/ˈmaɪl.stoʊn/"],
    ["birthday boy", "anak laki-laki yang berulang tahun", "/ˈbɜːrθ.deɪ bɔɪ/"],
    ["birthday girl", "anak perempuan yang berulang tahun", "/ˈbɜːrθ.deɪ ɡɜːrl/"],
    ["birthday person", "orang yang berulang tahun", "/ˈbɜːrθ.deɪ ˈpɜːr.sən/"],
    ["birthday month", "bulan ulang tahun", "/ˈbɜːrθ.deɪ mʌnθ/"],
    ["birthday party", "pesta ulang tahun", "/ˈbɜːrθ.deɪ ˈpɑːr.ti/"],
    ["birthday wish", "harapan ulang tahun", "/ˈbɜːrθ.deɪ wɪʃ/"],
    ["birthday card", "kartu ulang tahun", "/ˈbɜːrθ.deɪ kɑːrd/"],
  ],
  Technology: [
    ["technology", "teknologi", "/tekˈnɑː.lə.dʒi/"],
    ["technique", "teknik", "/tekˈniːk/"],
    ["science", "ilmu pengetahuan", "/ˈsaɪ.əns/"],
    ["engineering", "rekayasa", "/ˌen.dʒɪˈnɪr.ɪŋ/"],
    ["innovation", "inovasi", "/ˌɪn.əˈveɪ.ʃən/"],
    ["invention", "penemuan", "/ɪnˈven.ʃən/"],
    ["inventor", "penemu", "/ɪnˈven.tər/"],
    ["discovery", "temuan", "/dɪˈskʌv.ər.i/"],
    ["research", "penelitian", "/ˈriː.sɜːrtʃ/"],
    ["development", "pengembangan", "/dɪˈvel.əp.mənt/"],
    ["progress", "kemajuan", "/ˈprɑː.ɡres/"],
    ["advance", "maju", "/ədˈvæns/"],
    ["modern", "modern", "/ˈmɑː.dərn/"],
    ["digital", "digital", "/ˈdɪdʒ.ɪ.təl/"],
    ["analog", "analog", "/ˈæn.ə.lɔːɡ/"],
    ["electronic", "elektronik", "/ɪˌlekˈtrɑː.nɪk/"],
    ["automatic", "otomatis", "/ˌɔː.təˈmæt.ɪk/"],
    ["manual", "manual", "/ˈmæn.ju.əl/"],
    ["mechanical", "mekanis", "/məˈkæn.ɪ.kəl/"],
    ["smart", "pintar", "/smɑːrt/"],
    ["intelligent", "cerdas", "/ɪnˈtel.ə.dʒənt/"],
    ["efficient", "efisien", "/ɪˈfɪʃ.ənt/"],
    ["reliable", "andal", "/rɪˈlaɪ.ə.bəl/"],
    ["advanced", "canggih", "/ədˈvænst/"],
    ["latest", "terbaru", "/ˈleɪ.tɪst/"],
    ["upgrade", "peningkatan", "/ˈʌp.ɡreɪd/"],
    ["update", "pembaruan", "/ˈʌp.deɪt/"],
    ["version", "versi", "/ˈvɜːr.ʒən/"],
    ["release", "rilis", "/rɪˈliːs/"],
    ["launch", "peluncuran", "/lɔːntʃ/"],
    ["prototype", "prototipe", "/ˈproʊ.tə.taɪp/"],
    ["model", "model", "/ˈmɑː.dəl/"],
    ["system", "sistem", "/ˈsɪs.təm/"],
    ["device", "perangkat", "/dɪˈvaɪs/"],
    ["machine", "mesin", "/məˈʃiːn/"],
    ["tool", "alat", "/tuːl/"],
    ["equipment", "peralatan", "/ɪˈkwɪp.mənt/"],
    ["instrument", "instrumen", "/ˈɪn.strə.mənt/"],
    ["appliance", "peralatan rumah tangga", "/əˈplaɪ.əns/"],
    ["gadget", "gawai", "/ˈɡædʒ.ɪt/"],
    ["feature", "fitur", "/ˈfiː.tʃər/"],
    ["function", "fungsi", "/ˈfʌŋk.ʃən/"],
    ["specification", "spesifikasi", "/ˌspes.ə.fɪˈkeɪ.ʃən/"],
    ["performance", "kinerja", "/pərˈfɔːr.məns/"],
    ["capacity", "kapasitas", "/kəˈpæs.ə.ti/"],
    ["speed", "kecepatan", "/spiːd/"],
    ["power", "daya", "/ˈpaʊ.ər/"],
    ["energy", "energi", "/ˈen.ər.dʒi/"],
    ["signal", "sinyal", "/ˈsɪɡ.nəl/"],
    ["automation", "otomatisasi", "/ˌɔː.təˈmeɪ.ʃən/"],
  ],
  Hospital: [
    ["hospital", "rumah sakit", "/ˈhɑː.spɪ.təl/"],
    ["clinic", "klinik", "/ˈklɪn.ɪk/"],
    ["doctor", "dokter", "/ˈdɑːk.tər/"],
    ["nurse", "perawat", "/nɜːrs/"],
    ["patient", "pasien", "/ˈpeɪ.ʃənt/"],
    ["surgeon", "ahli bedah", "/ˈsɜːr.dʒən/"],
    ["specialist", "dokter spesialis", "/ˈspeʃ.əl.ɪst/"],
    ["midwife", "bidan", "/ˈmɪd.waɪf/"],
    ["pharmacist", "apoteker", "/ˈfɑːr.mə.sɪst/"],
    ["paramedic", "petugas medis darurat", "/ˌpær.əˈmed.ɪk/"],
    ["ambulance", "ambulans", "/ˈæm.bjə.ləns/"],
    ["emergency room", "unit gawat darurat", "/ɪˈmɜːr.dʒən.si ruːm/"],
    ["ward", "bangsal", "/wɔːrd/"],
    ["waiting room", "ruang tunggu", "/ˈweɪ.tɪŋ ruːm/"],
    ["operating room", "ruang operasi", "/ˈɑː.pə.reɪ.tɪŋ ruːm/"],
    ["intensive care unit", "ruang perawatan intensif", "/ɪnˈten.sɪv ker ˈjuː.nɪt/"],
    ["reception", "resepsionis", "/rɪˈsep.ʃən/"],
    ["appointment", "janji temu", "/əˈpɔɪnt.mənt/"],
    ["registration", "pendaftaran", "/ˌredʒ.ɪˈstreɪ.ʃən/"],
    ["medical record", "rekam medis", "/ˈmed.ɪ.kəl ˈrek.ərd/"],
    ["prescription", "resep", "/prɪˈskrɪp.ʃən/"],
    ["pharmacy", "apotek", "/ˈfɑːr.mə.si/"],
    ["medicine", "obat", "/ˈmed.ɪ.sən/"],
    ["tablet", "tablet", "/ˈtæb.lət/"],
    ["injection", "suntikan", "/ɪnˈdʒek.ʃən/"],
    ["syringe", "alat suntik", "/səˈrɪndʒ/"],
    ["bandage", "perban", "/ˈbæn.dɪdʒ/"],
    ["stretcher", "tandu", "/ˈstretʃ.ər/"],
    ["wheelchair", "kursi roda", "/ˈwiːl.tʃer/"],
    ["crutches", "kruk", "/ˈkrʌtʃ.ɪz/"],
    ["thermometer", "termometer", "/θərˈmɑː.mə.tər/"],
    ["stethoscope", "stetoskop", "/ˈsteθ.ə.skoʊp/"],
    ["X-ray", "sinar-X", "/ˈeks.reɪ/"],
    ["blood test", "tes darah", "/blʌd test/"],
    ["blood pressure", "tekanan darah", "/blʌd ˈpreʃ.ər/"],
    ["symptom", "gejala", "/ˈsɪmp.təm/"],
    ["diagnosis", "diagnosis", "/ˌdaɪ.əɡˈnoʊ.sɪs/"],
    ["treatment", "pengobatan", "/ˈtriːt.mənt/"],
    ["surgery", "operasi", "/ˈsɜːr.dʒər.i/"],
    ["fever", "demam", "/ˈfiː.vər/"],
    ["cough", "batuk", "/kɔːf/"],
    ["headache", "sakit kepala", "/ˈhed.eɪk/"],
    ["infection", "infeksi", "/ɪnˈfek.ʃən/"],
    ["allergy", "alergi", "/ˈæl.ər.dʒi/"],
    ["fracture", "patah tulang", "/ˈfræk.tʃər/"],
    ["wound", "luka", "/wuːnd/"],
    ["recovery", "pemulihan", "/rɪˈkʌv.ər.i/"],
    ["vaccine", "vaksin", "/vækˈsiːn/"],
    ["insurance", "asuransi", "/ɪnˈʃʊr.əns/"],
    ["discharge", "pemulangan pasien", "/ˈdɪs.tʃɑːrdʒ/"],
  ],
  Cafe: [
    ["cafe", "kafe", "/kæˈfeɪ/"],
    ["coffee", "kopi", "/ˈkɔː.fi/"],
    ["espresso", "espreso", "/eˈspres.oʊ/"],
    ["latte", "kopi susu (latte)", "/ˈlɑː.teɪ/"],
    ["cappuccino", "kapucino", "/ˌkæp.əˈtʃiː.noʊ/"],
    ["americano", "kopi hitam (americano)", "/əˌmer.ɪˈkɑː.noʊ/"],
    ["mocha", "kopi cokelat (moka)", "/ˈmoʊ.kə/"],
    ["macchiato", "makiato", "/ˌmɑː.kiˈɑː.toʊ/"],
    ["tea", "teh", "/tiː/"],
    ["iced tea", "es teh", "/aɪst tiː/"],
    ["green tea", "teh hijau", "/ɡriːn tiː/"],
    ["herbal tea", "teh herbal", "/ˈɜːr.bəl tiː/"],
    ["hot chocolate", "cokelat panas", "/hɑːt ˈtʃɑːk.lət/"],
    ["smoothie", "minuman buah kental (smoothie)", "/ˈsmuː.ði/"],
    ["juice", "jus", "/dʒuːs/"],
    ["milk", "susu", "/mɪlk/"],
    ["oat milk", "susu gandum (oat)", "/oʊt mɪlk/"],
    ["sugar", "gula", "/ˈʃʊɡ.ər/"],
    ["cream", "krim", "/kriːm/"],
    ["syrup", "sirup", "/ˈsɪr.əp/"],
    ["ice cube", "es batu", "/aɪs kjuːb/"],
    ["cup", "cangkir", "/kʌp/"],
    ["mug", "gelas besar (mug)", "/mʌɡ/"],
    ["glass", "gelas", "/ɡlæs/"],
    ["straw", "sedotan", "/strɔː/"],
    ["napkin", "serbet / tisu makan", "/ˈnæp.kɪn/"],
    ["spoon", "sendok", "/spuːn/"],
    ["fork", "garpu", "/fɔːrk/"],
    ["plate", "piring", "/pleɪt/"],
    ["tray", "nampan", "/treɪ/"],
    ["menu", "daftar menu", "/ˈmen.juː/"],
    ["order", "pesanan / memesan", "/ˈɔːr.dər/"],
    ["barista", "peracik kopi (barista)", "/bəˈriː.stə/"],
    ["waiter", "pelayan laki-laki", "/ˈweɪ.tər/"],
    ["waitress", "pelayan perempuan", "/ˈweɪ.trəs/"],
    ["cashier", "kasir", "/kæˈʃɪr/"],
    ["customer", "pelanggan", "/ˈkʌs.tə.mər/"],
    ["counter", "meja kasir / konter", "/ˈkaʊn.tər/"],
    ["table", "meja", "/ˈteɪ.bəl/"],
    ["chair", "kursi", "/tʃer/"],
    ["pastry", "kue panggang (pastry)", "/ˈpeɪ.stri/"],
    ["croissant", "roti sabit (kroisan)", "/krəˈsɑːnt/"],
    ["sandwich", "roti lapis", "/ˈsæn.wɪtʃ/"],
    ["cookie", "kue kering (kukis)", "/ˈkʊk.i/"],
    ["muffin", "kue mafin", "/ˈmʌf.ɪn/"],
    ["slice of cake", "sepotong kue", "/slaɪs əv keɪk/"],
    ["snack", "camilan", "/snæk/"],
    ["dessert", "makanan penutup", "/dɪˈzɜːrt/"],
    ["takeaway", "bawa pulang (bungkus)", "/ˈteɪk.ə.weɪ/"],
    ["dine in", "makan di tempat", "/daɪn ɪn/"],
  ],
  Traveling: [
    ["travel", "Bepergian", "/ˈtræv.əl/"],
    ["trip", "Perjalanan", "/trɪp/"],
    ["vacation", "Liburan", "/veɪˈkeɪ.ʃən/"],
    ["holiday", "Hari libur", "/ˈhɑː.lə.deɪ/"],
    ["tourist", "Wisatawan", "/ˈtʊr.ɪst/"],
    ["traveler", "Pelancong", "/ˈtræv.əl.ər/"],
    ["destination", "Tujuan perjalanan", "/ˌdes.tɪˈneɪ.ʃən/"],
    ["journey", "Perjalanan", "/ˈdʒɜːr.ni/"],
    ["adventure", "Petualangan", "/ədˈven.tʃər/"],
    ["explore", "Menjelajahi", "/ɪkˈsplɔːr/"],
    ["airport", "Bandara", "/ˈer.pɔːrt/"],
    ["airplane", "Pesawat terbang", "/ˈer.pleɪn/"],
    ["train", "Kereta api", "/treɪn/"],
    ["bus", "Bus", "/bʌs/"],
    ["ship", "Kapal", "/ʃɪp/"],
    ["taxi", "Taksi", "/ˈtæk.si/"],
    ["bicycle", "Sepeda", "/ˈbaɪ.sɪ.kəl/"],
    ["motorcycle", "Sepeda motor", "/ˈmoʊ.tərˌsaɪ.kəl/"],
    ["ticket", "Tiket", "/ˈtɪk.ɪt/"],
    ["passport", "Paspor", "/ˈpæs.pɔːrt/"],
    ["suitcase", "Koper", "/ˈsuːt.keɪs/"],
    ["backpack", "Tas ransel", "/ˈbæk.pæk/"],
    ["luggage", "Bagasi", "/ˈlʌɡ.ɪdʒ/"],
    ["map", "Peta", "/mæp/"],
    ["camera", "Kamera", "/ˈkæm.rə/"],
    ["hotel", "Hotel", "/hoʊˈtel/"],
    ["hostel", "Penginapan sederhana", "/ˈhɑː.stəl/"],
    ["reservation", "Pemesanan", "/ˌrez.ərˈveɪ.ʃən/"],
    ["receptionist", "Resepsionis", "/rɪˈsep.ʃən.ɪst/"],
    ["check-in", "Registrasi masuk", "/ˈtʃek.ɪn/"],
    ["check-out", "Registrasi keluar", "/ˈtʃek.aʊt/"],
    ["beach", "Pantai", "/biːtʃ/"],
    ["mountain", "Gunung", "/ˈmaʊn.tən/"],
    ["waterfall", "Air terjun", "/ˈwɔː.tər.fɔːl/"],
    ["forest", "Hutan", "/ˈfɔːr.ɪst/"],
    ["museum", "Museum", "/mjuˈziː.əm/"],
    ["temple", "Candi", "/ˈtem.pəl/"],
    ["monument", "Monumen", "/ˈmɑːn.jə.mənt/"],
    ["island", "Pulau", "/ˈaɪ.lənd/"],
    ["village", "Desa", "/ˈvɪl.ɪdʒ/"],
    ["guide", "Pemandu wisata", "/ɡaɪd/"],
    ["souvenir", "Oleh-oleh", "/ˌsuː.vəˈnɪr/"],
    ["sightseeing", "Melihat-lihat tempat wisata", "/ˈsaɪtˌsiː.ɪŋ/"],
    ["hiking", "Mendaki", "/ˈhaɪ.kɪŋ/"],
    ["camping", "Berkemah", "/ˈkæm.pɪŋ/"],
    ["swimming", "Berenang", "/ˈswɪm.ɪŋ/"],
    ["booking", "Memesan", "/ˈbʊk.ɪŋ/"],
    ["depart", "Berangkat", "/dɪˈpɑːrt/"],
    ["arrive", "Tiba", "/əˈraɪv/"],
    ["photograph", "Foto", "/ˈfoʊ.tə.ɡræf/"],
  ],
  Family: [
    ["family", "Keluarga", "/ˈfæm.əl.i/"],
    ["father", "Ayah", "/ˈfɑː.ðər/"],
    ["mother", "Ibu", "/ˈmʌð.ər/"],
    ["parents", "Orang tua", "/ˈper.ənts/"],
    ["son", "Anak laki-laki", "/sʌn/"],
    ["daughter", "Anak perempuan", "/ˈdɔː.tər/"],
    ["brother", "Saudara laki-laki", "/ˈbrʌð.ər/"],
    ["sister", "Saudara perempuan", "/ˈsɪs.tər/"],
    ["sibling", "Saudara kandung", "/ˈsɪb.lɪŋ/"],
    ["grandfather", "Kakek", "/ˈɡræn.fɑː.ðər/"],
    ["grandmother", "Nenek", "/ˈɡræn.mʌð.ər/"],
    ["grandparents", "Kakek dan nenek", "/ˈɡræn.per.ənts/"],
    ["uncle", "Paman", "/ˈʌŋ.kəl/"],
    ["aunt", "Bibi", "/ænt/"],
    ["cousin", "Sepupu", "/ˈkʌz.ən/"],
    ["nephew", "Keponakan laki-laki", "/ˈnef.juː/"],
    ["niece", "Keponakan perempuan", "/niːs/"],
    ["husband", "Suami", "/ˈhʌz.bənd/"],
    ["wife", "Istri", "/waɪf/"],
    ["baby", "Bayi", "/ˈbeɪ.bi/"],
    ["child", "Anak", "/tʃaɪld/"],
    ["children", "Anak-anak", "/ˈtʃɪl.drən/"],
    ["teenager", "Remaja", "/ˈtiːnˌeɪ.dʒər/"],
    ["adult", "Orang dewasa", "/əˈdʌlt/"],
    ["relative", "Kerabat", "/ˈrel.ə.tɪv/"],
    ["friend", "Teman", "/frend/"],
    ["best Friend", "Sahabat", "/best frend/"],
    ["neighbor", "Tetangga", "/ˈneɪ.bər/"],
    ["classmate", "Teman sekelas", "/ˈklæs.meɪt/"],
    ["teacher", "Guru", "/ˈtiː.tʃər/"],
    ["student", "Siswa", "/ˈstuː.dənt/"],
    ["doctor", "Dokter", "/ˈdɑːk.tər/"],
    ["nurse", "Perawat", "/nɜːrs/"],
    ["farmer", "Petani", "/ˈfɑːr.mər/"],
    ["driver", "Sopir", "/ˈdraɪ.vər/"],
    ["police Officer", "Polisi", "/pəˈliːs ˈɑː.fɪ.sər/"],
    ["chef", "Koki", "/ʃef/"],
    ["singer", "Penyanyi", "/ˈsɪŋ.ər/"],
    ["dancer", "Penari", "/ˈdæn.sər/"],
    ["artist", "Seniman", "/ˈɑːr.tɪst/"],
    ["kind", "Baik hati", "/kaɪnd/"],
    ["friendly", "Ramah", "/ˈfrend.li/"],
    ["honest", "Jujur", "/ˈɑː.nɪst/"],
    ["funny", "Lucu", "/ˈfʌn.i/"],
    ["brave", "Berani", "/breɪv/"],
    ["shy", "Pemalu", "/ʃaɪ/"],
    ["smart", "Pintar", "/smɑːrt/"],
    ["patient", "Sabar", "/ˈpeɪ.ʃənt/"],
    ["helpful", "Suka menolong", "/ˈhelp.fəl/"],
    ["polite", "Sopan", "/pəˈlaɪt/"],
  ],
  "Daily Life": [
    ["morning routine", "rutinitas pagi", "/ˈmɔːr.nɪŋ ruːˈtiːn/"],
    ["wake up", "bangun", "/weɪk ʌp/"],
    ["alarm clock", "jam alarm", "/əˈlɑːrm klɑːk/"],
    ["brush teeth", "menyikat gigi", "/brʌʃ tiːθ/"],
    ["take a shower", "mandi", "/teɪk ə ˈʃaʊ.ər/"],
    ["get dressed", "berpakaian", "/ɡet drest/"],
    ["breakfast", "sarapan", "/ˈbrek.fəst/"],
    ["commute", "perjalanan pergi-pulang kerja", "/kəˈmjuːt/"],
    ["traffic", "lalu lintas", "/ˈtræf.ɪk/"],
    ["public transport", "transportasi umum", "/ˈpʌb.lɪk ˈtræns.pɔːrt/"],
    ["bus", "bus", "/bʌs/"],
    ["train", "kereta", "/treɪn/"],
    ["motorbike", "sepeda motor", "/ˈmoʊ.tər.baɪk/"],
    ["neighbor", "tetangga", "/ˈneɪ.bər/"],
    ["housework", "pekerjaan rumah", "/ˈhaʊs.wɜːrk/"],
    ["cook", "memasak", "/kʊk/"],
    ["wash dishes", "mencuci piring", "/wɑːʃ ˈdɪʃ.ɪz/"],
    ["do laundry", "mencuci pakaian", "/duː ˈlɔːn.dri/"],
    ["iron", "menyetrika", "/ˈaɪ.ərn/"],
    ["sweep", "menyapu", "/swiːp/"],
    ["mop", "mengepel", "/mɑːp/"],
    ["vacuum", "menyedot debu", "/ˈvæk.juːm/"],
    ["garbage", "sampah", "/ˈɡɑːr.bɪdʒ/"],
    ["grocery shopping", "belanja kebutuhan sehari-hari", "/ˈɡroʊ.sər.i ˈʃɑː.pɪŋ/"],
    ["market", "pasar", "/ˈmɑːr.kɪt/"],
    ["supermarket", "supermarket", "/ˈsuː.pərˌmɑːr.kɪt/"],
    ["shopping list", "daftar belanja", "/ˈʃɑː.pɪŋ lɪst/"],
    ["bargain", "menawar", "/ˈbɑːr.ɡən/"],
    ["cash", "uang tunai", "/kæʃ/"],
    ["change", "uang kembalian", "/tʃeɪndʒ/"],
    ["bill", "tagihan", "/bɪl/"],
    ["rent", "sewa", "/rent/"],
    ["electricity bill", "tagihan listrik", "/ɪˌlekˈtrɪs.ə.ti bɪl/"],
    ["chore", "tugas rumah tangga", "/tʃɔːr/"],
    ["hobby", "hobi", "/ˈhɑː.bi/"],
    ["exercise", "berolahraga", "/ˈek.sər.saɪz/"],
    ["jogging", "jogging", "/ˈdʒɑː.ɡɪŋ/"],
    ["walk", "berjalan kaki", "/wɔːk/"],
    ["relax", "bersantai", "/rɪˈlæks/"],
    ["watch TV", "menonton TV", "/wɑːtʃ ˌtiːˈviː/"],
    ["read a book", "membaca buku", "/riːd ə bʊk/"],
    ["listen to music", "mendengarkan musik", "/ˈlɪs.ən tə ˈmjuː.zɪk/"],
    ["meet friends", "bertemu teman", "/miːt frendz/"],
    ["weekend", "akhir pekan", "/ˈwiːk.end/"],
    ["holiday", "liburan", "/ˈhɑː.lə.deɪ/"],
    ["weather", "cuaca", "/ˈweð.ər/"],
    ["rainy", "hujan", "/ˈreɪ.ni/"],
    ["sunny", "cerah", "/ˈsʌn.i/"],
    ["bedtime", "waktu tidur", "/ˈbed.taɪm/"],
    ["sleep", "tidur", "/sliːp/"],
  ],
  Job: [
    ["job", "pekerjaan", "/dʒɑːb/"],
    ["career", "karier", "/kəˈrɪr/"],
    ["occupation", "jabatan pekerjaan", "/ˌɑː.kjəˈpeɪ.ʃən/"],
    ["profession", "profesi", "/prəˈfeʃ.ən/"],
    ["employee", "karyawan", "/ɪmˈplɔɪ.iː/"],
    ["employer", "pemberi kerja", "/ɪmˈplɔɪ.ər/"],
    ["manager", "manajer", "/ˈmæn.ɪ.dʒər/"],
    ["supervisor", "penyelia", "/ˈsuː.pərˌvaɪ.zər/"],
    ["director", "direktur", "/dəˈrek.tər/"],
    ["colleague", "rekan kerja", "/ˈkɑː.liːɡ/"],
    ["coworker", "teman sekantor", "/ˈkoʊˌwɜːr.kər/"],
    ["client", "klien", "/ˈklaɪ.ənt/"],
    ["office", "kantor", "/ˈɔː.fɪs/"],
    ["company", "perusahaan", "/ˈkʌm.pə.ni/"],
    ["department", "departemen", "/dɪˈpɑːrt.mənt/"],
    ["factory", "pabrik", "/ˈfæk.tər.i/"],
    ["workplace", "tempat kerja", "/ˈwɜːrk.pleɪs/"],
    ["vacancy", "lowongan", "/ˈveɪ.kən.si/"],
    ["apply", "melamar", "/əˈplaɪ/"],
    ["application letter", "surat lamaran", "/ˌæp.lɪˈkeɪ.ʃən ˈlet.ər/"],
    ["resume", "daftar riwayat hidup", "/ˈrez.ə.meɪ/"],
    ["interview", "wawancara", "/ˈɪn.tər.vjuː/"],
    ["candidate", "kandidat", "/ˈkæn.dɪ.dət/"],
    ["hire", "merekrut", "/ˈhaɪ.ər/"],
    ["recruiter", "perekrut", "/rɪˈkruː.tər/"],
    ["qualification", "kualifikasi", "/ˌkwɑː.lə.fɪˈkeɪ.ʃən/"],
    ["experience", "pengalaman", "/ɪkˈspɪr.i.əns/"],
    ["skill", "keterampilan", "/skɪl/"],
    ["training", "pelatihan", "/ˈtreɪ.nɪŋ/"],
    ["contract", "kontrak", "/ˈkɑːn.trækt/"],
    ["salary", "gaji", "/ˈsæl.ər.i/"],
    ["wage", "upah", "/weɪdʒ/"],
    ["bonus", "bonus", "/ˈboʊ.nəs/"],
    ["overtime", "lembur", "/ˈoʊ.vər.taɪm/"],
    ["promotion", "promosi", "/prəˈmoʊ.ʃən/"],
    ["raise", "kenaikan gaji", "/reɪz/"],
    ["benefit", "tunjangan", "/ˈben.ə.fɪt/"],
    ["leave", "cuti", "/liːv/"],
    ["sick leave", "cuti sakit", "/sɪk liːv/"],
    ["shift", "giliran kerja", "/ʃɪft/"],
    ["full-time", "penuh waktu", "/ˌfʊlˈtaɪm/"],
    ["part-time", "paruh waktu", "/ˌpɑːrtˈtaɪm/"],
    ["deadline", "tenggat waktu", "/ˈded.laɪn/"],
    ["meeting", "rapat", "/ˈmiː.tɪŋ/"],
    ["project", "proyek", "/ˈprɑː.dʒekt/"],
    ["task", "tugas", "/tæsk/"],
    ["report", "laporan", "/rɪˈpɔːrt/"],
    ["resign", "mengundurkan diri", "/rɪˈzaɪn/"],
    ["retire", "pensiun", "/rɪˈtaɪr/"],
    ["unemployed", "menganggur", "/ˌʌn.ɪmˈplɔɪd/"],
  ],
  "Feelings and emotions": [
    ["feeling", "perasaan", "/ˈfiː.lɪŋ/"],
    ["emotion", "emosi", "/ɪˈmoʊ.ʃən/"],
    ["mood", "suasana hati", "/muːd/"],
    ["happy", "bahagia", "/ˈhæp.i/"],
    ["sad", "sedih", "/sæd/"],
    ["angry", "marah", "/ˈæŋ.ɡri/"],
    ["afraid", "takut", "/əˈfreɪd/"],
    ["scared", "ketakutan", "/skerd/"],
    ["worried", "khawatir", "/ˈwɜːr.id/"],
    ["anxious", "cemas", "/ˈæŋk.ʃəs/"],
    ["stressed", "stres", "/strest/"],
    ["calm", "tenang", "/kɑːm/"],
    ["relaxed", "santai", "/rɪˈlækst/"],
    ["tired", "lelah", "/ˈtaɪ.ərd/"],
    ["exhausted", "kelelahan", "/ɪɡˈzɔː.stɪd/"],
    ["bored", "bosan", "/bɔːrd/"],
    ["lonely", "kesepian", "/ˈloʊn.li/"],
    ["jealous", "cemburu", "/ˈdʒel.əs/"],
    ["envious", "iri", "/ˈen.vi.əs/"],
    ["embarrassed", "malu", "/ɪmˈber.əst/"],
    ["ashamed", "malu (karena bersalah)", "/əˈʃeɪmd/"],
    ["guilty", "merasa bersalah", "/ˈɡɪl.ti/"],
    ["disappointed", "kecewa", "/ˌdɪs.əˈpɔɪn.tɪd/"],
    ["frustrated", "frustrasi", "/ˈfrʌs.treɪ.tɪd/"],
    ["annoyed", "kesal", "/əˈnɔɪd/"],
    ["upset", "gundah", "/ʌpˈset/"],
    ["confused", "bingung", "/kənˈfjuːzd/"],
    ["hopeful", "penuh harapan", "/ˈhoʊp.fəl/"],
    ["optimistic", "optimis", "/ˌɑːp.təˈmɪs.tɪk/"],
    ["pessimistic", "pesimis", "/ˌpes.əˈmɪs.tɪk/"],
    ["confident", "percaya diri", "/ˈkɑːn.fə.dənt/"],
    ["insecure", "tidak percaya diri", "/ˌɪn.sɪˈkjʊr/"],
    ["brave", "berani", "/breɪv/"],
    ["relieved", "lega", "/rɪˈliːvd/"],
    ["satisfied", "puas", "/ˈsæt.ɪs.faɪd/"],
    ["pleased", "senang", "/pliːzd/"],
    ["content", "tenteram", "/kənˈtent/"],
    ["miserable", "merana", "/ˈmɪz.ər.ə.bəl/"],
    ["depressed", "tertekan", "/dɪˈprest/"],
    ["cheerful", "ceria", "/ˈtʃɪr.fəl/"],
    ["excited", "bersemangat", "/ɪkˈsaɪ.tɪd/"],
    ["enthusiastic", "antusias", "/ɪnˌθuː.ziˈæs.tɪk/"],
    ["grateful", "bersyukur", "/ˈɡreɪt.fəl/"],
    ["sympathy", "simpati", "/ˈsɪm.pə.θi/"],
    ["empathy", "empati", "/ˈem.pə.θi/"],
    ["compassion", "belas kasih", "/kəmˈpæʃ.ən/"],
    ["hatred", "kebencian", "/ˈheɪ.trɪd/"],
    ["trust", "kepercayaan", "/trʌst/"],
    ["cry", "menangis", "/kraɪ/"],
    ["laugh", "tertawa", "/læf/"],
  ],
  Shopping: [
    ["shopping", "belanja", "/ˈʃɑː.pɪŋ/"],
    ["shop", "toko kecil", "/ʃɑːp/"],
    ["store", "toko", "/stɔːr/"],
    ["mall", "pusat perbelanjaan", "/mɔːl/"],
    ["shopper", "pembeli", "/ˈʃɑː.pər/"],
    ["salesperson", "tenaga penjual", "/ˈseɪlzˌpɜːr.sən/"],
    ["cashier", "kasir", "/kæˈʃɪr/"],
    ["customer", "pelanggan", "/ˈkʌs.tə.mər/"],
    ["product", "produk", "/ˈprɑː.dʌkt/"],
    ["brand", "merek", "/brænd/"],
    ["size", "ukuran", "/saɪz/"],
    ["color", "warna", "/ˈkʌl.ər/"],
    ["fitting room", "ruang ganti", "/ˈfɪt.ɪŋ ruːm/"],
    ["try on", "mencoba (pakaian)", "/traɪ ɑːn/"],
    ["price", "harga", "/praɪs/"],
    ["price tag", "label harga", "/praɪs tæɡ/"],
    ["discount", "diskon", "/ˈdɪs.kaʊnt/"],
    ["sale", "obral", "/seɪl/"],
    ["offer", "penawaran", "/ˈɔː.fər/"],
    ["promotion", "promosi", "/prəˈmoʊ.ʃən/"],
    ["coupon", "kupon", "/ˈkuː.pɑːn/"],
    ["voucher", "voucer", "/ˈvaʊ.tʃər/"],
    ["bargain", "barang murah", "/ˈbɑːr.ɡən/"],
    ["cheap", "murah", "/tʃiːp/"],
    ["expensive", "mahal", "/ɪkˈspen.sɪv/"],
    ["afford", "mampu membeli", "/əˈfɔːrd/"],
    ["budget", "anggaran", "/ˈbʌdʒ.ɪt/"],
    ["receipt", "struk", "/rɪˈsiːt/"],
    ["payment", "pembayaran", "/ˈpeɪ.mənt/"],
    ["cash", "tunai", "/kæʃ/"],
    ["credit card", "kartu kredit", "/ˈkred.ɪt kɑːrd/"],
    ["debit card", "kartu debit", "/ˈdeb.ɪt kɑːrd/"],
    ["shopping cart", "keranjang belanja", "/ˈʃɑː.pɪŋ kɑːrt/"],
    ["shopping bag", "tas belanja", "/ˈʃɑː.pɪŋ bæɡ/"],
    ["queue", "antrean", "/kjuː/"],
    ["counter", "meja kasir", "/ˈkaʊn.tər/"],
    ["stock", "stok", "/stɑːk/"],
    ["sold out", "habis terjual", "/soʊld aʊt/"],
    ["in stock", "tersedia", "/ɪn stɑːk/"],
    ["new arrival", "barang baru", "/nuː əˈraɪ.vəl/"],
    ["refund", "pengembalian dana", "/ˈriː.fʌnd/"],
    ["exchange", "menukar", "/ɪksˈtʃeɪndʒ/"],
    ["return", "mengembalikan", "/rɪˈtɜːrn/"],
    ["warranty", "garansi", "/ˈwɔːr.ən.ti/"],
    ["delivery", "pengiriman", "/dɪˈlɪv.ər.i/"],
    ["free shipping", "gratis ongkos kirim", "/friː ˈʃɪp.ɪŋ/"],
    ["online shopping", "belanja daring", "/ˌɑːn.laɪn ˈʃɑː.pɪŋ/"],
    ["review", "ulasan", "/rɪˈvjuː/"],
    ["compare", "membandingkan", "/kəmˈper/"],
    ["purchase", "pembelian", "/ˈpɜːr.tʃəs/"],
  ],
  "Places and Directions": [
    ["direction", "arah", "/dəˈrek.ʃən/"],
    ["place", "tempat", "/pleɪs/"],
    ["address", "alamat", "/ˈæd.res/"],
    ["street", "jalan", "/striːt/"],
    ["road", "jalan raya", "/roʊd/"],
    ["avenue", "jalan besar", "/ˈæv.ə.nuː/"],
    ["intersection", "persimpangan", "/ˌɪn.tərˈsek.ʃən/"],
    ["crossroads", "perempatan", "/ˈkrɔːs.roʊdz/"],
    ["corner", "sudut", "/ˈkɔːr.nər/"],
    ["traffic light", "lampu lalu lintas", "/ˈtræf.ɪk laɪt/"],
    ["zebra crossing", "penyeberangan zebra", "/ˈziː.brə ˈkrɔː.sɪŋ/"],
    ["bridge", "jembatan", "/brɪdʒ/"],
    ["roundabout", "bundaran", "/ˈraʊnd.ə.baʊt/"],
    ["sidewalk", "trotoar", "/ˈsaɪd.wɔːk/"],
    ["block", "blok", "/blɑːk/"],
    ["left", "kiri", "/left/"],
    ["right", "kanan", "/raɪt/"],
    ["straight", "lurus", "/streɪt/"],
    ["turn left", "belok kiri", "/tɜːrn left/"],
    ["turn right", "belok kanan", "/tɜːrn raɪt/"],
    ["go straight", "jalan terus", "/ɡoʊ streɪt/"],
    ["cross", "menyeberang", "/krɔːs/"],
    ["pass", "melewati", "/pæs/"],
    ["follow", "mengikuti", "/ˈfɑː.loʊ/"],
    ["behind", "di belakang", "/bɪˈhaɪnd/"],
    ["in front of", "di depan", "/ɪn frʌnt əv/"],
    ["next to", "di sebelah", "/nekst tuː/"],
    ["opposite", "di seberang", "/ˈɑː.pə.zɪt/"],
    ["between", "di antara", "/bɪˈtwiːn/"],
    ["near", "dekat", "/nɪr/"],
    ["far", "jauh", "/fɑːr/"],
    ["north", "utara", "/nɔːrθ/"],
    ["south", "selatan", "/saʊθ/"],
    ["east", "timur", "/iːst/"],
    ["west", "barat", "/west/"],
    ["map", "peta", "/mæp/"],
    ["landmark", "penanda lokasi", "/ˈlænd.mɑːrk/"],
    ["bank", "bank", "/bæŋk/"],
    ["post office", "kantor pos", "/ˈpoʊst ˌɔː.fɪs/"],
    ["police station", "kantor polisi", "/pəˈliːs ˈsteɪ.ʃən/"],
    ["bus stop", "halte bus", "/ˈbʌs stɑːp/"],
    ["train station", "stasiun kereta", "/ˈtreɪn ˈsteɪ.ʃən/"],
    ["airport", "bandara", "/ˈer.pɔːrt/"],
    ["mosque", "masjid", "/mɑːsk/"],
    ["church", "gereja", "/tʃɜːrtʃ/"],
    ["park", "taman", "/pɑːrk/"],
    ["museum", "museum", "/mjuˈziː.əm/"],
    ["gas station", "pom bensin (SPBU)", "/ˈɡæs ˈsteɪ.ʃən/"],
    ["restaurant", "restoran", "/ˈres.tə.rɑːnt/"],
    ["lost", "tersesat", "/lɔːst/"],
  ],
  School: [
    ["school", "sekolah", "/skuːl/"],
    ["classroom", "ruang kelas", "/ˈklæs.ruːm/"],
    ["teacher", "guru", "/ˈtiː.tʃər/"],
    ["student", "siswa", "/ˈstuː.dənt/"],
    ["principal", "kepala sekolah", "/ˈprɪn.sə.pəl/"],
    ["lecturer", "dosen", "/ˈlek.tʃər.ər/"],
    ["classmate", "teman sekelas", "/ˈklæs.meɪt/"],
    ["uniform", "seragam", "/ˈjuː.nə.fɔːrm/"],
    ["lesson", "pelajaran", "/ˈles.ən/"],
    ["subject", "mata pelajaran", "/ˈsʌb.dʒekt/"],
    ["timetable", "jadwal pelajaran", "/ˈtaɪmˌteɪ.bəl/"],
    ["homework", "pekerjaan rumah (PR)", "/ˈhoʊm.wɜːrk/"],
    ["assignment", "tugas", "/əˈsaɪn.mənt/"],
    ["exam", "ujian", "/ɪɡˈzæm/"],
    ["test", "tes", "/test/"],
    ["quiz", "kuis", "/kwɪz/"],
    ["grade", "nilai", "/ɡreɪd/"],
    ["score", "skor", "/skɔːr/"],
    ["report card", "rapor", "/rɪˈpɔːrt kɑːrd/"],
    ["certificate", "sertifikat", "/sərˈtɪf.ɪ.kət/"],
    ["textbook", "buku pelajaran", "/ˈtekst.bʊk/"],
    ["notebook", "buku tulis", "/ˈnoʊt.bʊk/"],
    ["pencil", "pensil", "/ˈpen.səl/"],
    ["eraser", "penghapus", "/ɪˈreɪ.sər/"],
    ["ruler", "penggaris", "/ˈruː.lər/"],
    ["backpack", "ransel", "/ˈbæk.pæk/"],
    ["blackboard", "papan tulis hitam", "/ˈblæk.bɔːrd/"],
    ["whiteboard", "papan tulis putih", "/ˈwaɪt.bɔːrd/"],
    ["marker", "spidol", "/ˈmɑːr.kər/"],
    ["desk", "meja belajar", "/desk/"],
    ["library", "perpustakaan", "/ˈlaɪ.brer.i/"],
    ["laboratory", "laboratorium", "/ˈlæb.rə.tɔːr.i/"],
    ["canteen", "kantin", "/kænˈtiːn/"],
    ["playground", "lapangan bermain", "/ˈpleɪ.ɡraʊnd/"],
    ["field", "lapangan", "/fiːld/"],
    ["break time", "waktu istirahat", "/breɪk taɪm/"],
    ["attendance", "kehadiran", "/əˈten.dəns/"],
    ["absent", "tidak hadir", "/ˈæb.sənt/"],
    ["late", "terlambat", "/leɪt/"],
    ["discipline", "disiplin", "/ˈdɪs.ə.plɪn/"],
    ["rule", "peraturan", "/ruːl/"],
    ["mathematics", "matematika", "/ˌmæθ.əˈmæt.ɪks/"],
    ["science", "ilmu pengetahuan alam", "/ˈsaɪ.əns/"],
    ["history", "sejarah", "/ˈhɪs.tər.i/"],
    ["geography", "geografi", "/dʒiˈɑː.ɡrə.fi/"],
    ["literature", "sastra", "/ˈlɪt.ər.ə.tʃər/"],
    ["scholarship", "beasiswa", "/ˈskɑː.lər.ʃɪp/"],
    ["graduate", "lulus", "/ˈɡrædʒ.u.eɪt/"],
    ["university", "universitas", "/ˌjuː.nəˈvɜːr.sə.ti/"],
    ["degree", "gelar", "/dɪˈɡriː/"],
  ],
};

const usedIds = new Set<string>();
const VOCABULARY: Word[] = Object.entries(RAW_VOCAB).flatMap(([topic, items]) =>
  items.map(([word, meaning, ipa]) => {
    const slug = word.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const id = usedIds.has(slug)
      ? topic.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + slug
      : slug;
    usedIds.add(id);
    return {
      id,
      word,
      topic,
      ipa,
      meaning,
      example: 'Let us practice saying "' + word + '" in a conversation about ' + topic.toLowerCase() + ".",
      exampleId: meaning + ' — Mari berlatih mengucapkan "' + word + '" dalam topik ' + topic + ".",
      tip: "Ucapkan '" + word + "' (" + ipa + ") dengan artikulasi suku kata yang jelas.",
    };
  })
);

const TOPICS = [
  { name: "Birthday", icon: Gift },
  { name: "Technology", icon: Cpu },
  { name: "Hospital", icon: Building2 },
  { name: "Cafe", icon: Coffee },
  { name: "Traveling", icon: Plane },
  { name: "Family", icon: Users },
  { name: "Daily Life", icon: Sun },
  { name: "Job", icon: Briefcase },
  { name: "Feelings and emotions", icon: Smile },
  { name: "Shopping", icon: ShoppingBag },
  { name: "Places and Directions", icon: MapPin },
  { name: "School", icon: GraduationCap },
];

const GITHUB_VOCABULARY_CODE = [
  'import { createFileRoute, Link } from "@tanstack/react-router";',
  'import { useState, useMemo } from "react";',
  'import {',
  '  Search, Mic, ArrowLeft, Gift, Cpu, Building2, Coffee,',
  '  Plane, Users, Sun, Briefcase, Smile, ShoppingBag, MapPin, GraduationCap',
  '} from "lucide-react";',
  'import { VOCABULARY } from "@/data/vocabulary";',
  'import { SpeakButton } from "@/components/SpeakButton";',
  '',
  'export const Route = createFileRoute("/vocabulary")({',
  '  head: () => ({',
  '    meta: [',
  '      { title: "Daftar Kosakata — PronounceUp" },',
  '      { name: "description", content: "Pelajari kosakata bahasa Inggris berdasarkan 12 topik sehari-hari." },',
  '    ],',
  '  }),',
  '  component: VocabularyPage,',
  '});',
  '',
  'const TOPICS = [',
  '  { name: "Birthday", icon: Gift },',
  '  { name: "Technology", icon: Cpu },',
  '  { name: "Hospital", icon: Building2 },',
  '  { name: "Cafe", icon: Coffee },',
  '  { name: "Traveling", icon: Plane },',
  '  { name: "Family", icon: Users },',
  '  { name: "Daily Life", icon: Sun },',
  '  { name: "Job", icon: Briefcase },',
  '  { name: "Feelings and emotions", icon: Smile },',
  '  { name: "Shopping", icon: ShoppingBag },',
  '  { name: "Places and Directions", icon: MapPin },',
  '  { name: "School", icon: GraduationCap },',
  '];',
  '',
  'function VocabularyPage() {',
  '  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);',
  '  const [query, setQuery] = useState("");',
  '',
  '  const filteredWords = useMemo(() => {',
  '    if (!selectedTopic) return [];',
  '    const q = query.trim().toLowerCase();',
  '    return VOCABULARY.filter((w) => {',
  '      const matchTopic = ((w as any).topic || "").toLowerCase() === selectedTopic.toLowerCase();',
  '      if (!matchTopic) return false;',
  '      if (!q) return true;',
  '      return (',
  '        w.word.toLowerCase().includes(q) ||',
  '        ((w as any).meaning || "").toLowerCase().includes(q) ||',
  '        w.example.toLowerCase().includes(q) ||',
  '        w.exampleId.toLowerCase().includes(q)',
  '      );',
  '    });',
  '  }, [selectedTopic, query]);',
  '',
  '  if (!selectedTopic) {',
  '    return (',
  '      <div className="mx-auto max-w-4xl px-4 py-10">',
  '        <h1 className="font-display text-4xl text-foreground">Daftar Kosakata</h1>',
  '        <p className="mt-2 text-muted-foreground">Pilih topik terlebih dahulu untuk melihat daftar kosakata.</p>',
  '        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">',
  '          {TOPICS.map((t) => {',
  '            const IconComponent = t.icon;',
  '            const count = VOCABULARY.filter((w) => ((w as any).topic || "").toLowerCase() === t.name.toLowerCase()).length;',
  '            return (',
  '              <button',
  '                key={t.name}',
  '                onClick={() => { setSelectedTopic(t.name); setQuery(""); }}',
  '                className="card flex flex-col items-start text-left transition-all hover:border-primary hover:shadow-md cursor-pointer group"',
  '              >',
  '                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">',
  '                  <IconComponent className="h-6 w-6" />',
  '                </div>',
  '                <h3 className="mt-4 font-display text-xl text-foreground">{t.name}</h3>',
  '                <span className="mt-2 text-xs font-semibold text-primary">',
  '                  {count > 0 ? count + " Kata tersedia" : "Belum ada kata"} →',
  '                </span>',
  '              </button>',
  '            );',
  '          })}',
  '        </div>',
  '      </div>',
  '    );',
  '  }',
  '',
  '  return (',
  '    <div className="mx-auto max-w-4xl px-4 py-10">',
  '      <button onClick={() => { setSelectedTopic(null); setQuery(""); }} className="mb-6 flex items-center gap-2 text-sm font-semibold text-primary hover:underline">',
  '        <ArrowLeft className="h-4 w-4" /> Ganti Topik',
  '      </button>',
  '      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">',
  '        <div>',
  '          <h1 className="font-display text-4xl text-foreground">Kosakata: {selectedTopic}</h1>',
  '          <p className="mt-2 text-muted-foreground">Menampilkan {filteredWords.length} kosakata.</p>',
  '        </div>',
  '        <div className="relative w-full sm:w-72">',
  '          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />',
  '          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari kata atau arti..." className="w-full rounded-xl border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground" />',
  '        </div>',
  '      </div>',
  '      <div className="mt-8 grid gap-4 sm:grid-cols-2">',
  '        {filteredWords.map((w) => (',
  '          <article key={w.id} className="card flex flex-col justify-between">',
  '            <div>',
  '              <div className="flex items-start justify-between gap-2">',
  '                <div>',
  '                  <h2 className="font-display text-2xl text-foreground" lang="en">{w.word}</h2>',
  '                  <p className="font-mono text-sm text-primary">{w.ipa}</p>',
  '                </div>',
  '                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{(w as any).meaning || w.exampleId}</span>',
  '              </div>',
  '              <p className="mt-4 text-sm text-foreground" lang="en">"{w.example}"</p>',
  '              <p className="mt-1 text-xs text-muted-foreground">{w.exampleId}</p>',
  '            </div>',
  '            <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">',
  '              <SpeakButton text={w.word} label="Dengar" />',
  '              <Link to="/practice" search={{ word: w.id }} className="btn-primary ml-auto inline-flex items-center gap-1.5 text-xs">',
  '                <Mic className="h-3.5 w-3.5" /> Latih Kata Ini',
  '              </Link>',
  '            </div>',
  '          </article>',
  '        ))}',
  '      </div>',
  '    </div>',
  '  );',
  '}',
].join("\n");

function SpeakButton({ text, label = "Dengar" }: { text: string; label?: string }) {
  const speak = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <button
      type="button"
      onClick={speak}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors cursor-pointer"
    >
      <Volume2 className="h-4 w-4 text-blue-600" />
      {label}
    </button>
  );
}

export default function App() {
  const [viewMode, setViewMode] = useState<"preview" | "code">("preview");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const filteredWords = useMemo(() => {
    if (!selectedTopic) return [];
    const q = query.trim().toLowerCase();
    return VOCABULARY.filter((w) => {
      const matchTopic = w.topic.toLowerCase() === selectedTopic.toLowerCase();
      if (!matchTopic) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.example.toLowerCase().includes(q)
      );
    });
  }, [selectedTopic, query]);

  const handleCopy = () => {
    navigator.clipboard.writeText(GITHUB_VOCABULARY_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
              P
            </div>
            <span className="font-bold text-slate-900">Vocabulary Route (vocabulary.tsx)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === "preview" ? "code" : "preview")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Code2 className="h-4 w-4 text-blue-600" />
              {viewMode === "preview" ? "Lihat Kode GitHub" : "Kembali ke Preview"}
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Tersalin!" : "Salin Kode GitHub"}
            </button>
          </div>
        </div>
      </header>

      {viewMode === "code" ? (
        <div className="mx-auto max-w-4xl px-4 py-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">Kode untuk `src/routes/vocabulary.tsx`</h2>
            <p className="mt-1 text-sm text-slate-600">
              Tempelkan kode ini ke file <code>src/routes/vocabulary.tsx</code> di repositori GitHub milikmu.
            </p>
            <pre className="mt-4 max-h-[70vh] overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
              <code>{GITHUB_VOCABULARY_CODE}</code>
            </pre>
          </div>
        </div>
      ) : !selectedTopic ? (
        <div className="mx-auto max-w-4xl px-4 py-10">
          <h1 className="text-3xl font-bold text-slate-900">Daftar Kosakata</h1>
          <p className="mt-2 text-slate-600">
            Pilih topik terlebih dahulu untuk melihat daftar kosakata, arti, dan cara pengucapannya.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOPICS.map((t) => {
              const IconComponent = t.icon;
              const count = VOCABULARY.filter(
                (w) => w.topic.toLowerCase() === t.name.toLowerCase()
              ).length;

              return (
                <button
                  key={t.name}
                  onClick={() => {
                    setSelectedTopic(t.name);
                    setQuery("");
                  }}
                  className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-blue-500 hover:shadow-md cursor-pointer group"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <IconComponent className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{t.name}</h3>
                  <span className="mt-2 text-xs font-semibold text-blue-600">
                    {count} Kata tersedia →
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl px-4 py-10">
          <button
            onClick={() => {
              setSelectedTopic(null);
              setQuery("");
            }}
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Ganti Topik
          </button>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Kosakata: {selectedTopic}</h1>
              <p className="mt-1 text-sm text-slate-600">
                Menampilkan {filteredWords.length} kosakata untuk topik {selectedTopic}.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kata atau arti..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {filteredWords.map((w) => (
              <article
                key={w.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900" lang="en">
                        {w.word}
                      </h2>
                      <p className="font-mono text-sm text-blue-600">{w.ipa}</p>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {w.meaning}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-700" lang="en">
                    "{w.example}"
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{w.exampleId}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <SpeakButton text={w.word} label="Dengar" />
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    <Mic className="h-3.5 w-3.5" /> Siap Dilatih
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
