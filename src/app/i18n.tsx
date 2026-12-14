import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from "react"

export type Language = "en" | "bm"

const bm: Record<string, string> = {
  "Home": "Laman utama",
  "Register as volunteer": "Daftar sebagai sukarelawan",
  "Register volunteer": "Daftar sukarelawan",
  "Register here": "Daftar di sini",
  "Register now": "Daftar sekarang",
  "Register": "Daftar",
  "Sign in": "Log masuk",
  "Volunteer sign in": "Log masuk sukarelawan",
  "Administrator sign in": "Log masuk pentadbir",
  "Sign out": "Log keluar",
  "Welcome back.": "Selamat kembali.",
  "Volunteer": "Sukarelawan",
  "Volunteers": "Sukarelawan",
  "Administrator": "Pentadbir",
  "Staff": "Kakitangan",
  "Overview": "Gambaran keseluruhan",
  "Dashboard": "Papan pemuka",
  "Volunteer Registration": "Pendaftaran Sukarelawan",
  "Aid Distribution": "Pengagihan Bantuan",
  "Distributions": "Pengagihan",
  "Distribution activities": "Aktiviti pengagihan",
  "Beneficiaries": "Penerima bantuan",
  "Aid categories & items": "Kategori dan barangan bantuan",
  "Post-Mission Report": "Laporan selepas misi",
  "My profile": "Profil saya",
  "My assignments": "Tugasan saya",
  "Sukarelawan": "Sukarelawan",
  "Pending": "Menunggu",
  "Pending review": "Menunggu semakan",
  "Pending applications": "Permohonan menunggu",
  "Eligible": "Layak",
  "Ineligible": "Tidak layak",
  "Approved": "Diluluskan",
  "Rejected": "Ditolak",
  "Active": "Aktif",
  "Inactive": "Tidak aktif",
  "Planned": "Dirancang",
  "In progress": "Sedang berjalan",
  "Completed": "Selesai",
  "All": "Semua",
  "All districts": "Semua daerah",
  "All categories": "Semua kategori",
  "All eligibility statuses": "Semua status kelayakan",
  "All locations": "Semua lokasi",
  "Search": "Cari",
  "Search beneficiaries": "Cari penerima bantuan",
  "Search name, IC, phone, address…": "Cari nama, nombor kad pengenalan, telefon, alamat…",
  "Search name, IC, email, phone…": "Cari nama, nombor kad pengenalan, e-mel, telefon…",
  "Search activities": "Cari aktiviti",
  "Search title, code, location…": "Cari tajuk, kod, lokasi…",
  "Search items": "Cari barangan",
  "Search items…": "Cari barangan…",
  "Search volunteers": "Cari sukarelawan",
  "Search distributions": "Cari pengagihan",
  "District": "Daerah",
  "Location": "Lokasi",
  "Date": "Tarikh",
  "January": "Januari",
  "Jan": "Jan",
  "February": "Februari",
  "Feb": "Feb",
  "March": "Mac",
  "Mar": "Mac",
  "April": "April",
  "Apr": "Apr",
  "May": "Mei",
  "June": "Jun",
  "Jun": "Jun",
  "July": "Julai",
  "Jul": "Jul",
  "August": "Ogos",
  "Aug": "Ogos",
  "September": "September",
  "Sept": "Sept",
  "Sep": "Sep",
  "October": "Oktober",
  "Oct": "Okt",
  "November": "November",
  "Nov": "Nov",
  "December": "Disember",
  "Dec": "Dis",
  "Date & time": "Tarikh dan masa",
  "From": "Dari",
  "To": "Hingga",
  "Category": "Kategori",
  "Status": "Status",
  "Eligibility": "Kelayakan",
  "Eligibility status": "Status kelayakan",
  "Activity": "Aktiviti",
  "Item": "Barangan",
  "Items": "Barangan",
  "Quantity": "Kuantiti",
  "Quantity in stock": "Kuantiti dalam stok",
  "In stock": "Dalam stok",
  "Reserved": "Ditempah",
  "Available": "Tersedia",
  "Actions": "Tindakan",
  "Beneficiary": "Penerima bantuan",
  "Recipient": "Penerima",
  "Receipt": "Penerimaan",
  "IC number": "Nombor kad pengenalan",
  "Household": "Isi rumah",
  "Household size": "Saiz isi rumah",
  "Aid received": "Bantuan diterima",
  "Registered": "Didaftarkan",
  "Full name": "Nama penuh",
  "Full name (as in IC)": "Nama penuh (seperti dalam kad pengenalan)",
  "Gender": "Jantina",
  "Male": "Lelaki",
  "Female": "Perempuan",
  "Date of birth": "Tarikh lahir",
  "Home address": "Alamat rumah",
  "Contact information": "Maklumat hubungan",
  "Mobile": "Telefon bimbit",
  "Mobile number": "Nombor telefon bimbit",
  "Email": "E-mel",
  "Password": "Kata laluan",
  "Address": "Alamat",
  "Occupation / field of work": "Pekerjaan / bidang kerja",
  "Occupation": "Pekerjaan",
  "Skills": "Kemahiran",
  "Skills assessed by YAM": "Kemahiran dinilai oleh YAM",
  "Availability": "Ketersediaan",
  "Emergency contact": "Orang untuk dihubungi ketika kecemasan",
  "Emergency contact name": "Nama orang untuk dihubungi ketika kecemasan",
  "Their phone": "Nombor telefon mereka",
  "Name": "Nama",
  "Relationship": "Hubungan",
  "Phone": "Nombor telefon",
  "Confirm password": "Sahkan kata laluan",
  "Notes": "Catatan",
  "Monthly household income (RM)": "Pendapatan bulanan isi rumah (RM)",
  "House photo": "Foto rumah",
  "Eligibility review": "Semakan kelayakan",
  "Eligibility review note": "Catatan semakan kelayakan",
  "Record the administrator's review outcome. Income and photos are supporting information; this prototype does not apply automatic eligibility thresholds.": "Rekod keputusan semakan pentadbir. Pendapatan dan foto ialah maklumat sokongan; prototaip ini tidak menggunakan kriteria kelayakan automatik.",
  "Required when marking a beneficiary ineligible.": "Wajib diisi apabila penerima ditandakan tidak layak.",
  "Optional supporting note; do not treat income or photos as automatic criteria.": "Catatan sokongan pilihan; pendapatan atau foto bukan kriteria automatik.",
  "Only beneficiaries marked Eligible can be assigned.": "Hanya penerima yang ditandakan Layak boleh ditugaskan.",
  "Save": "Simpan",
  "Save changes": "Simpan perubahan",
  "Save profile": "Simpan profil",
  "Cancel": "Batal",
  "Close": "Tutup",
  "Dismiss": "Tutup",
  "Confirm": "Sahkan",
  "Delete": "Padam",
  "Edit": "Sunting",
  "Add": "Tambah",
  "Add item": "Tambah barangan",
  "New item": "Barangan baharu",
  "New category": "Kategori baharu",
  "Remove": "Buang",
  "Discard": "Buang perubahan",
  "Unsaved changes": "Perubahan belum disimpan",
  "Review": "Semak",
  "Review applications": "Semak permohonan",
  "Review all": "Semak semua",
  "View all": "Lihat semua",
  "New distribution": "Pengagihan baharu",
  "Upcoming": "Akan datang",
  "Nothing upcoming.": "Tiada aktiviti akan datang.",
  "No assignments yet": "Belum ada tugasan",
  "You'll see activities here once an administrator assigns you.": "Aktiviti akan dipaparkan di sini selepas pentadbir memberikan tugasan kepada anda.",
  "Aid distribution activities the administrator has assigned you to.": "Aktiviti pengagihan bantuan yang diberikan oleh pentadbir kepada anda.",
  "Apply to join activities and track your application approvals.": "Mohon untuk menyertai aktiviti dan jejak kelulusan permohonan anda.",
  "Activities open for applications": "Aktiviti yang menerima permohonan",
  "Apply for activity": "Mohon menyertai aktiviti",
  "Apply again": "Mohon semula",
  "Application submitted": "Permohonan dihantar",
  "Your application is awaiting administrator approval.": "Permohonan anda sedang menunggu kelulusan pentadbir.",
  "Applications awaiting approval": "Permohonan menunggu kelulusan",
  "Your volunteer account must be approved and active to apply.": "Akaun sukarelawan anda perlu diluluskan dan aktif untuk membuat permohonan.",
  "No activities open": "Tiada aktiviti dibuka",
  "New activities will appear here when they are available.": "Aktiviti baharu akan dipaparkan di sini apabila tersedia.",
  "No approved upcoming activities.": "Tiada aktiviti akan datang yang diluluskan.",
  "Upcoming · Approved": "Akan datang · Diluluskan",
  "Volunteer applications": "Permohonan sukarelawan",
  "Volunteer applications to review": "Permohonan sukarelawan untuk disemak",
  "awaiting approval": "menunggu kelulusan",
  "No volunteer applications awaiting review.": "Tiada permohonan sukarelawan menunggu semakan.",
  "Volunteers apply to activities; review their applications on the activity page.": "Sukarelawan memohon untuk menyertai aktiviti; semak permohonan mereka pada halaman aktiviti.",
  "Plan activities, review volunteer applications, select beneficiaries, and track progress.": "Rancang aktiviti, semak permohonan sukarelawan, pilih penerima bantuan dan jejak kemajuan.",
  "Active (can apply)": "Aktif (boleh memohon)",
  "They can now sign in and apply to distributions.": "Mereka kini boleh log masuk dan memohon untuk menyertai pengagihan.",
  "Keep your contact details, skills and availability up to date so the administrator can review your activity applications.": "Pastikan maklumat hubungan, kemahiran dan ketersediaan anda terkini supaya pentadbir boleh menyemak permohonan aktiviti anda.",
  "The administrator sees this when reviewing your activity applications.": "Pentadbir melihat maklumat ini semasa menyemak permohonan aktiviti anda.",
  "Volunteer application approved": "Permohonan sukarelawan diluluskan",
  "Volunteer application rejected": "Permohonan sukarelawan ditolak",
  "This activity is completed and cannot accept volunteers.": "Aktiviti ini telah selesai dan tidak boleh menerima sukarelawan.",
  "Only approved, active volunteers can be added to an activity.": "Hanya sukarelawan yang diluluskan dan aktif boleh ditambah ke aktiviti.",
  "Items:": "Barangan:",
  "Create distribution": "Cipta pengagihan",
  "Select": "Pilih",
  "Select all": "Pilih semua",
  "Select district": "Pilih daerah",
  "Select category": "Pilih kategori",
  "Select one": "Pilih satu",
  "Choose": "Pilih",
  "Choose district": "Pilih daerah",
  "Choose category": "Pilih kategori",
  "Enter": "Masukkan",
  "Nothing in this range": "Tiada rekod dalam julat ini",
  "No beneficiaries match": "Tiada penerima bantuan yang sepadan",
  "No volunteers match": "Tiada sukarelawan yang sepadan",
  "No applications waiting": "Tiada permohonan menunggu",
  "New registrations appear here.": "Pendaftaran baharu akan dipaparkan di sini.",
  "Try a different search or filter.": "Cuba carian atau penapis yang lain.",
  "No activities found": "Tiada aktiviti ditemui",
  "No upcoming activities.": "Tiada aktiviti akan datang.",
  "No applications waiting.": "Tiada permohonan menunggu.",
  "No items": "Tiada barangan",
  "Add an aid item to this category.": "Tambah barangan bantuan ke kategori ini.",
  "No beneficiaries selected yet.": "Belum ada penerima bantuan dipilih.",
  "results": "hasil",
  "Previous page": "Halaman sebelumnya",
  "Next page": "Halaman seterusnya",
  "Back to top": "Kembali ke atas",
  "Back home": "Kembali ke laman utama",
  "Skip to content": "Langkau ke kandungan",
  "Open menu": "Buka menu",
  "Close menu": "Tutup menu",
  "Switch to light mode": "Tukar ke mod cerah",
  "Switch to dark mode": "Tukar ke mod gelap",
  "Switch language to Bahasa Malaysia": "Tukar bahasa ke Bahasa Malaysia",
  "Switch language to English": "Tukar bahasa ke Bahasa Inggeris",
  "Main": "Utama",
  "Mobile navigation": "Navigasi mudah alih",
  "YAM Sabah home": "Laman utama YAM Sabah",
  "Yayasan Amal Malaysia Cawangan Sabah": "Yayasan Amal Malaysia Cawangan Sabah",
  "Volunteers in blue shirts packing food into bags": "Sukarelawan berbaju biru sedang mengisi makanan ke dalam beg",
  "Update your profile and see your assignments.": "Kemas kini profil dan lihat tugasan anda.",
  "Two volunteers in masks and gloves packing paper bags under a canopy": "Dua sukarelawan memakai pelitup muka dan sarung tangan sedang mengisi beg kertas di bawah kanopi",
  "prototype with demo data": "prototaip dengan data contoh",
  "Application submitted": "Permohonan dihantar",
  "Profile updated": "Profil dikemas kini",
  "Report exported": "Laporan dieksport",
  "Item updated": "Barangan dikemas kini",
  "Item added": "Barangan ditambah",
  "Item deleted": "Barangan dipadam",
  "Please try again.": "Sila cuba lagi.",
  "Enter your email and password.": "Masukkan e-mel dan kata laluan anda.",
  "Invalid email or password.": "E-mel atau kata laluan tidak sah.",
  "Your application is still pending review. You can sign in once an administrator approves it.": "Permohonan anda masih menunggu semakan. Anda boleh log masuk selepas diluluskan oleh pentadbir.",
  "Your application was not approved": "Permohonan anda tidak diluluskan",
  "Unable to verify credentials in this browser. Please try again.": "Tidak dapat mengesahkan kelayakan dalam pelayar ini. Sila cuba lagi.",
  "Prototype credentials: Admin and seeded approved volunteers use demo1234. New volunteers use their registration password after approval. Prototype accounts are held in memory only.": "Kelayakan prototaip: Pentadbir dan sukarelawan diluluskan yang disediakan menggunakan demo1234. Sukarelawan baharu menggunakan kata laluan pendaftaran selepas diluluskan. Akaun prototaip disimpan dalam memori sahaja.",
  "Selamat pagi": "Selamat pagi",
  "Selamat tengah hari": "Selamat tengah hari",
  "Selamat petang": "Selamat petang",
  "Selamat malam": "Selamat malam",
  "Module 2 · Aid Distribution": "Modul 2 · Pengagihan Bantuan",
  "Module 1 · Volunteer Registration": "Modul 1 · Pendaftaran Sukarelawan",
  "Maintain recipient records and review eligibility. Beneficiaries do not sign in to the system.": "Urus rekod penerima bantuan dan semak kelayakan. Penerima bantuan tidak log masuk ke sistem.",
  "Register beneficiary": "Daftar penerima bantuan",
  "Review applications, set volunteer status and search the volunteer list.": "Semak permohonan, tetapkan status sukarelawan dan cari dalam senarai sukarelawan.",
  "Applications": "Permohonan",
  "Application": "Permohonan",
  "Applied": "Memohon",
  "No completed distributions match this date range and filters.": "Tiada pengagihan selesai yang sepadan dengan julat tarikh dan penapis ini.",
  "YAM Sabah · Completed distributions": "YAM Sabah · Pengagihan selesai",
  "Automatically summarizes aid distributed, delivery/installation dates and recipient receipt confirmations.": "Ringkasan automatik bantuan yang diagihkan, tarikh penghantaran atau pemasangan, serta pengesahan penerimaan oleh penerima bantuan.",
  "Recipient delivery & receipt confirmation": "Penghantaran kepada penerima dan pengesahan penerimaan",
  "One row per recipient. Solar activities include an installation date.": "Satu baris bagi setiap penerima. Aktiviti solar merangkumi tarikh pemasangan.",
  "Generated": "Dijana",
  "No distributions match these filters.": "Tiada pengagihan yang sepadan dengan penapis ini.",
  "Details": "Butiran",
  "Time": "Masa",
  "Start time": "Masa mula",
  "End time": "Masa tamat",
  "Items and quantities": "Barangan dan kuantiti",
  "New distribution activity": "Aktiviti pengagihan baharu",
  "Activity title": "Tajuk aktiviti",
  "Create activity": "Cipta aktiviti",
  "Volunteer applications to review and": "permohonan sukarelawan untuk disemak dan",
  "upcoming distribution activities": "aktiviti pengagihan akan datang",
  "approved": "diluluskan",
  "completed": "selesai",
  "items ·": "barangan ·",
  "categories": "kategori",
  "New volunteer?": "Sukarelawan baharu?",
  "Units": "Unit",
  "units": "unit",
  "Activity date": "Tarikh aktiviti",
  "Delivery date": "Tarikh penghantaran",
  "Installation date": "Tarikh pemasangan",
  "Installation date (if applicable)": "Tarikh pemasangan (jika berkenaan)",
  "Receipt confirmed": "Penerimaan disahkan",
  "Confirmed": "Disahkan",
  "Not recorded": "Belum direkodkan",
  "Print / PDF": "Cetak / PDF",
  "Export CSV": "Eksport CSV",
  "By category": "Mengikut kategori",
  "By date": "Mengikut tarikh",
  "By location": "Mengikut lokasi",
  "Activities": "Aktiviti",
  "Beneficiaries reached": "Penerima bantuan dicapai",
  "Volunteers involved": "Sukarelawan terlibat",
  "Units distributed": "Unit diagihkan",
  "Delivery dates recorded": "Tarikh penghantaran direkodkan",
  "Receipts confirmed": "Penerimaan disahkan",
  "Distribution details": "Butiran pengagihan",
  "Volunteer registration open": "Pendaftaran sukarelawan dibuka",
  "Volunteer registration": "Pendaftaran sukarelawan",
  "Aid distribution": "Pengagihan bantuan",
  "Scroll to explore": "Tatal untuk meneroka",
  "Help begins behind these doors": "Bantuan bermula di sebalik pintu ini",
  "Hover or tab to a door to open it.": "Halakan atau tekan Tab pada pintu untuk membukanya.",
  "Tap a door to open it.": "Ketik pintu untuk membukanya.",
  "Become a volunteer": "Jadilah sukarelawan",
  "Tell us your skills and when you're free.": "Kongsikan kemahiran dan masa kelapangan anda.",
  "Staff only": "Untuk kakitangan sahaja",
  "Approve volunteers and manage aid distribution.": "Luluskan sukarelawan dan urus pengagihan bantuan.",
  "How it works.": "Cara ia berfungsi.",
  "Four steps.": "Empat langkah.",
  "Get approved": "Dapatkan kelulusan",
  "Get assigned": "Terima tugasan",
  "Aid on record": "Bantuan direkodkan",
  "Ready to help?": "Sedia untuk membantu?",
  "Register as a volunteer.": "Daftar sebagai sukarelawan.",
  "Volunteers and aid,": "Sukarelawan dan bantuan,",
  "in one place for": "di satu tempat untuk",
  "Food packs": "Pek makanan",
  "Clothing": "Pakaian",
  "Medical aid": "Bantuan perubatan",
  "Medical supplies": "Bekalan perubatan",
  "Hygiene kits": "Kit kebersihan",
  "School supplies": "Bekalan sekolah",
  "Solar sets": "Set solar",
  "Sabah": "Sabah",
  "Register as a volunteer, and help YAM Sabah plan and record every aid distribution, from the items handed out to the families who receive them.": "Daftar sebagai sukarelawan dan bantu YAM Sabah merancang serta merekod setiap pengagihan bantuan, daripada barangan yang disalurkan kepada keluarga penerimanya.",
  "Yayasan Amal Malaysia · Cawangan Sabah": "Yayasan Amal Malaysia · Cawangan Sabah",
  "Volunteer records and aid distribution records live in one system, so it's always clear who delivered what, to whom, and when.": "Rekod sukarelawan dan pengagihan bantuan disimpan dalam satu sistem supaya jelas siapa menghantar bantuan, kepada siapa dan bila.",
  "\"I registered once, and now I'm assigned to the distributions near Penampang that match my skills.\"": "\"Saya mendaftar sekali dan kini ditugaskan ke pengagihan berhampiran Penampang yang sesuai dengan kemahiran saya.\"",
  "Volunteer records capture your skills and availability.": "Rekod sukarelawan merangkumi kemahiran dan ketersediaan anda.",
  "Fill in your personal details, contact information, skills and availability.": "Isikan maklumat peribadi, hubungan, kemahiran dan ketersediaan anda.",
  "An administrator reviews your application and approves it.": "Pentadbir menyemak dan meluluskan permohonan anda.",
  "Approved, active volunteers are assigned to aid distribution activities.": "Sukarelawan aktif yang diluluskan akan ditugaskan untuk aktiviti pengagihan bantuan.",
  "Every activity records its items, quantities and beneficiaries.": "Setiap aktiviti merekodkan barangan, kuantiti dan penerima bantuan.",
  "We'll review it quickly.": "Kami akan menyemaknya dengan segera.",
  "Personal details": "Maklumat peribadi",
  "Initial skills (optional)": "Kemahiran awal (pilihan)",
  "Availability (optional)": "Ketersediaan (pilihan)",
  "Account": "Akaun",
  "Select skills you have. YAM will review them with your work background and assign verified skills during application review.": "Pilih kemahiran yang anda miliki. YAM akan menyemaknya berdasarkan latar belakang kerja anda dan menetapkan kemahiran yang disahkan semasa semakan permohonan.",
  "YAM will assess and record relevant skills during application review.": "YAM akan menilai dan merekodkan kemahiran berkaitan semasa semakan permohonan.",
  "Your application goes to a YAM Sabah administrator for review. Once approved you can sign in, update your profile and be assigned to aid distribution activities.": "Permohonan anda akan disemak oleh pentadbir YAM Sabah. Selepas diluluskan, anda boleh log masuk, mengemas kini profil dan menerima tugasan pengagihan bantuan.",
  "Submit application": "Hantar permohonan",
  "Already registered?": "Sudah mendaftar?",
  "At least 8 characters.": "Sekurang-kurangnya 8 aksara.",
  "Available on": "Lapangkan masa pada",
  "Not available": "Tidak tersedia",
  "time": "masa",
  "Mon": "Isn",
  "Tue": "Sel",
  "Wed": "Rab",
  "Thu": "Kha",
  "Fri": "Jum",
  "Sat": "Sab",
  "Sun": "Ahd",
  "You'll use this to sign in.": "Anda akan menggunakannya untuk log masuk.",
  "e.g. electrician, teacher, healthcare worker": "cth. juruelektrik, guru, petugas kesihatan",
  "e.g. Parent": "cth. Ibu bapa",
  "I confirm my details are accurate and agree to the YAM volunteer code of conduct.": "Saya mengesahkan maklumat saya adalah tepat dan bersetuju dengan tatakelakuan sukarelawan YAM.",
  "First Aid": "Pertolongan cemas",
  "Logistics": "Logistik",
  "Driving": "Memandu",
  "Cooking": "Memasak",
  "Counselling": "Kaunseling",
  "Teaching": "Pengajaran",
  "Medical": "Perubatan",
  "Boat Handling": "Pengendalian bot",
  "Data Entry": "Kemasukan data",
  "Translation": "Terjemahan",
  "Password confirmation": "Pengesahan kata laluan",
  "Verifying…": "Sedang mengesahkan…",
  "YAM Introduction": "Pengenalan YAM",
  "Portrait of Salman bin Datuk Ismail": "Potret Salman bin Datuk Ismail",
  "About Yayasan Amal Malaysia": "Mengenai Yayasan Amal Malaysia",
  "A humanitarian NGO registered in Malaysia, serving communities through welfare, disaster relief and volunteer work.": "Sebuah NGO kemanusiaan berdaftar di Malaysia yang berkhidmat kepada masyarakat melalui kebajikan, bantuan bencana dan kerja sukarelawan.",
  "ROS registration": "Pendaftaran ROS",
  "Our motto": "Moto kami",
  "Serving Humanity, Doing Good for Allah": "Berkhidmat Untuk Kemanusiaan, Beramal Kerana Allah",
  "YAM Sabah Branch": "Cawangan YAM Sabah",
  "Sabah Branch Chairman": "Pengerusi Cawangan Sabah",
  "Office address": "Alamat pejabat",
  "Office phone": "Talian pejabat",
  "WhatsApp only": "WhatsApp sahaja",
  "Bank accounts": "Akaun bank",
  "Frequently asked questions": "Soalan lazim",
  "What is Yayasan Amal Malaysia?": "Apakah Yayasan Amal Malaysia?",
  "AMAL MALAYSIA is a non-governmental organisation registered with Malaysia’s Registry of Societies (ROS), registration no. PPM-10-014-30052001.": "AMAL MALAYSIA ialah sebuah badan bukan kerajaan yang berdaftar dengan Jabatan Pendaftaran Pertubuhan Malaysia (ROS), nombor pendaftaran PPM-10-014-30052001.",
  "Its work is guided by kindness and the motto “Serving Humanity, Doing Good for Allah.”": "Gerak kerja AMAL MALAYSIA berteraskan kebajikan dengan moto “Berkhidmat Untuk Kemanusiaan, Beramal Kerana Allah.”",
  "What kind of work does YAM do?": "Apakah bentuk kerja yang dilakukan oleh YAM?",
  "YAM runs welfare and humanitarian programmes. During disasters in Malaysia or overseas, it can mobilise volunteers and donations.": "YAM menjalankan program kebajikan dan kemanusiaan. Apabila bencana berlaku di dalam atau luar negara, YAM boleh menggerakkan sukarelawan dan sumbangan.",
  "For overseas disaster response, YAM works with the International Federation for Relief and Development (IFRD).": "Bagi bantuan bencana di luar negara, YAM bekerjasama dengan rakan strategik, International Federation for Relief and Development (IFRD).",
  "How can I contribute if I work full time?": "Bagaimanakah saya boleh menyumbang jika bekerja sepenuh masa?",
  "You can contribute your time, money or goods. Join Relawan Amal to take part in volunteer programmes.": "Anda masih boleh menyumbang tenaga, kewangan atau barangan. Sertai Relawan Amal untuk terlibat dalam program sukarelawan.",
  "Programmes include outreach to homeless communities, Misi Ziarah Mahabbah in Sabah and Sarawak, and support for converts and people experiencing poverty.": "Program termasuk membantu golongan gelandangan, Misi Ziarah Mahabbah di Sabah dan Sarawak, serta menyantuni saudara baharu dan golongan miskin.",
  "Are there special requirements to become a volunteer?": "Apakah syarat untuk menjadi sukarelawan?",
  "No special qualifications are required. Volunteering is open to people of all backgrounds and religions.": "Tiada syarat khas untuk menjadi sukarelawan AMAL Malaysia. Penyertaan terbuka kepada semua bangsa dan agama.",
  "What can I gain from volunteering?": "Apakah manfaat menyertai program sukarelawan?",
  "You can take part in humanitarian activities in Malaysia and abroad, supporting communities facing poverty and hardship.": "Anda berpeluang menyertai aktiviti kemanusiaan di dalam dan luar negara serta membantu masyarakat miskin dan daif.",
  "Can I join if I live outside Kuala Lumpur or Selangor?": "Bolehkah saya menyertai YAM jika tinggal di luar Kuala Lumpur atau Selangor?",
  "Yes. Join the YAM branch in your state. Sabah residents can join Relawan Amal Sabah; volunteers in other states can contact their local branch.": "Sudah tentu. Sertai cawangan YAM di negeri anda. Penduduk Sabah boleh menyertai Relawan Amal Sabah, manakala penduduk negeri lain boleh menghubungi cawangan masing-masing.",
  "What are YAM Malaysia’s flagship projects?": "Apakah projek utama Yayasan Amal Malaysia?",
  "YAM has four high-impact programmes: Human Development Academy (HUDA), Education for Better Future (Edu4BetterFuture), Water for Life (Water4Life), and AmalDoktor.": "Yayasan Amal Malaysia mempunyai empat projek berimpak tinggi: Human Development Academy (HUDA), Education for Better Future (Edu4BetterFuture), Water for Life (Water4Life) dan AmalDoktor.",
  "These projects support communities with significant needs, particularly in developing countries.": "Projek-projek ini membantu komuniti yang sangat memerlukan, terutamanya di negara-negara membangun.",
}
const sortedTranslations = Object.entries(bm).sort(
  ([a], [b]) => b.length - a.length,
)
const bmValues = new Set(Object.values(bm))
const shortTranslations = new Set([
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
])
const en: Record<string, string> = {}
const ambiguousMalay = new Set<string>()
for (const [source, translated] of Object.entries(bm)) {
  if (en[translated]) ambiguousMalay.add(translated)
  else en[translated] = source
}
for (const translated of ambiguousMalay) delete en[translated]
Object.assign(en, {
  "Sukarelawan": "Volunteer",
  "Pendaftaran Sukarelawan": "Volunteer registration",
  "Log masuk": "Sign in",
  "Selamat pagi": "Good morning",
  "Selamat tengah hari": "Good afternoon",
  "Selamat petang": "Good afternoon",
  "Selamat malam": "Good evening",
  "Yayasan Amal Malaysia · Cawangan Sabah": "Yayasan Amal Malaysia · Sabah Branch",
})
const sortedEnglish = Object.entries(en).sort(
  ([a], [b]) => b.length - a.length,
)

export function translate(text: string, language: Language) {
  const core = text.trim()
  if (!core) return text
  if (language === "bm" && bmValues.has(core)) return text
  const start = text.indexOf(core)
  const catalog = language === "bm" ? bm : en
  const sortedCatalog = language === "bm" ? sortedTranslations : sortedEnglish
  let translated = catalog[core] ?? core
  if (translated === core) {
    for (const [source, replacement] of sortedCatalog) {
      if (source.length < 5 && !shortTranslations.has(source)) continue
      if (!translated.toLowerCase().includes(source.toLowerCase()))
        continue
      const escaped = source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      const startsWithWord = /^[A-Za-z0-9_]/.test(source)
      const endsWithWord = /[A-Za-z0-9_]$/.test(source)
      const pattern = `${startsWithWord ? "\\b" : ""}${escaped}${endsWithWord ? "\\b" : ""}`
      translated = translated.replace(new RegExp(pattern, "gi"), replacement)
    }
  }
  return `${text.slice(0, start)}${translated}${text.slice(start + core.length)}`
}

const LanguageContext = createContext<{
  language: Language
  setLanguage: (language: Language) => void
  t: (text: string) => string
} | null>(null)

function initialLanguage(): Language {
  return localStorage.getItem("yam-language") === "bm" ? "bm" : "en"
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(initialLanguage)
  useEffect(() => {
    localStorage.setItem("yam-language", language)
    document.documentElement.lang = language === "bm" ? "ms" : "en"
  }, [language])
  const t = useCallback((text: string) => translate(text, language), [language])
  const value = useMemo(() => ({ language, setLanguage, t }), [language, t])
  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) throw new Error("useLanguage must be used within LanguageProvider")
  return context
}

const TRANSLATABLE_PROPS = [
  "aria-label",
  "aria-description",
  "alt",
  "placeholder",
  "title",
]

export function localizeNode(node: ReactNode, t: (text: string) => string): ReactNode {
  if (typeof node === "string") return t(node)
  if (Array.isArray(node)) {
    let changed = false
    const translated = node.map((child, index) => {
      let next = localizeNode(child, t)
      if (next !== child) changed = true
      if (isValidElement(next) && next.key === null) {
        next = cloneElement(next, { key: `localized-${index}` })
        changed = true
      }
      return next
    })
    return changed ? translated : node
  }
  if (!isValidElement(node)) return node

  const element = node as ReactElement<{ children?: ReactNode } & Record<string, unknown>>
  const translatedProps: Record<string, string> = {}
  for (const prop of TRANSLATABLE_PROPS) {
    const value = element.props[prop]
    if (typeof value === "string") translatedProps[prop] = t(value)
  }
  const children = element.props.children
  const translatedChildren = children === undefined ? undefined : localizeNode(children, t)
  if (
    element.type === "option" &&
    element.props.value === undefined &&
    typeof children === "string"
  )
    translatedProps.value = children
  if (
    translatedChildren === children &&
    Object.keys(translatedProps).every((key) => translatedProps[key] === element.props[key])
  )
    return node
  return Array.isArray(translatedChildren)
    ? cloneElement(element, translatedProps, ...translatedChildren)
    : cloneElement(element, translatedProps, translatedChildren)
}
