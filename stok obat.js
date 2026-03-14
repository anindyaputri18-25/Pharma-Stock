// ==========================================
// 1. FUNGSI GLOBAL & DATABASE (LOCALSTORAGE)
// ==========================================

function getDatabase() {
    return JSON.parse(localStorage.getItem('databaseObat')) || [];
}

function saveDatabase(data) {
    localStorage.setItem('databaseObat', JSON.stringify(data));
}

function handleAuth(user, pass, isLoginMode) {
    let registeredUsers = JSON.parse(localStorage.getItem('usersList')) || [];
    const foundUser = registeredUsers.find(u => u.username === user);

    if (isLoginMode) {
        if (foundUser) {
            if (foundUser.password === pass) {
                return { success: true, message: "Login Berhasil!" };
            } else {
                return { success: false, message: "⚠️ Password salah!" };
            }
        } else if (user === 'Admin' && pass === '123') {
            return { success: true, message: "Login Admin Berhasil!" };
        } else {
            registeredUsers.push({ username: user, password: pass });
            localStorage.setItem('usersList', JSON.stringify(registeredUsers));
            return { success: true, message: "Akun baru otomatis terdaftar!" };
        }
    } else {
        if (foundUser) {
            return { success: false, message: "❌ Username sudah digunakan!" };
        } else {
            registeredUsers.push({ username: user, password: pass });
            localStorage.setItem('usersList', JSON.stringify(registeredUsers));
            return { success: true, message: "✅ Pendaftaran Berhasil!" };
        }
    }
}

function checkLogin() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const path = window.location.pathname;
    const currentPage = path.split("/").pop();
    
    if (!isLoggedIn && currentPage !== 'login.html' && currentPage !== 'index.html' && currentPage !== '') {
        window.location.href = 'login.html';
    }
}

function logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// ==========================================
// 2. LOGIKA FITUR AKUN & PROFIL
// ==========================================

function displayAccountInfo() {
    const user = localStorage.getItem('currentUser') || 'Admin';
    
    const nameDisplay = document.getElementById('userNameDisplay');
    const initialDisplay = document.getElementById('userInitial');
    const modalName = document.getElementById('modalUserName');
    const modalInit = document.getElementById('modalInitial');

    if (nameDisplay) nameDisplay.innerText = user;
    if (initialDisplay) initialDisplay.innerText = user.charAt(0).toUpperCase();
    if (modalName) modalName.innerText = user;
    if (modalInit) modalInit.innerText = user.charAt(0).toUpperCase();
}

function lihatDetailObat(namaObat) {
    sessionStorage.setItem('searchKeyword', namaObat);
    window.location.href = 'stok obat.html';
}

function openAccountModal() {
    const modal = document.getElementById('accountModal');
    if (modal) {
        modal.classList.remove('hidden');
        displayAccountInfo();
    }
}

function closeAccountModal() {
    const modal = document.getElementById('accountModal');
    if (modal) modal.classList.add('hidden');
}

function updateProfileName() {
    const newName = document.getElementById('newNameInput').value;
    
    if (newName.trim() !== "") {
        localStorage.setItem('currentUser', newName);
        displayAccountInfo(); 
        document.getElementById('newNameInput').value = ''; 
        alert("Nama akun berhasil diperbarui!");
        closeAccountModal();
    } else {
        alert("Mohon masukkan nama yang valid!");
    }
}

// ==========================================
// 3. LOGIKA HALAMAN MONITORING STOK (DENGAN KATEGORI)
// ==========================================

function renderTable() {
    const tableBody = document.getElementById('stokTableBody');
    if (!tableBody) return; 

    const daftarObat = getDatabase();
    tableBody.innerHTML = '';

    if (daftarObat.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-gray-400">Belum ada data stok.</td></tr>`;
        return;
    }

    const filterKeyword = sessionStorage.getItem('searchKeyword');
    let dataTampil = daftarObat;

    if (filterKeyword) {
        dataTampil = daftarObat.filter(o => o.nama.toLowerCase().includes(filterKeyword.toLowerCase()));
        sessionStorage.removeItem('searchKeyword');
    }

    dataTampil.sort((a, b) => a.jumlah - b.jumlah);

    dataTampil.forEach((obat) => {
        const isKritis = obat.jumlah <= 30;
        const warnaStok = isKritis ? 'text-red-600 font-bold' : 'text-blue-600 font-bold';
        
        // Logika warna label kategori
        let warnaKategori = "bg-gray-100 text-gray-600";
        if (obat.kategori === "Obat Bebas") warnaKategori = "bg-green-100 text-green-700";
        if (obat.kategori === "Obat Bebas Terbatas") warnaKategori = "bg-blue-100 text-blue-700";
        if (obat.kategori === "Obat Keras") warnaKategori = "bg-red-100 text-red-700";
        if (obat.kategori === "Alat Kesehatan") warnaKategori = "bg-purple-100 text-purple-700";

        tableBody.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-4">
                    <p class="font-bold text-gray-800 uppercase text-sm">${obat.nama}</p>
                    <span class="text-[9px] px-2 py-0.5 rounded-md font-black uppercase ${warnaKategori}">
                        ${obat.kategori || 'Tanpa Kategori'}
                    </span>
                </td>
                <td class="p-4 ${warnaStok}">${obat.jumlah}</td>
                <td class="p-4 text-sm text-gray-600">${obat.expired || '-'}</td>
                <td class="p-4 text-center">
                    <button onclick="hapusObat(${obat.id})" class="text-red-500 hover:font-bold transition">
                         <i class="fas fa-trash-alt"></i> Hapus
                    </button>
                </td>
            </tr>`;
    });
}

function toggleModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.classList.toggle('hidden');
}

function simpanObat() {
    const nama = document.getElementById('namaObat').value;
    const jumlah = parseInt(document.getElementById('jumlahObat').value);
    const kategori = document.getElementById('kategoriObat') ? document.getElementById('kategoriObat').value : 'Obat Bebas';
    const expired = document.getElementById('tglExpired') ? document.getElementById('tglExpired').value : '';

    if (nama.trim() !== "" && !isNaN(jumlah) && jumlah >= 0) {
        let daftarObat = getDatabase();
        const index = daftarObat.findIndex(o => o.nama.toLowerCase() === nama.toLowerCase());
        
        if (index !== -1) {
            daftarObat[index].jumlah += jumlah;
            daftarObat[index].kategori = kategori; // Update kategori
            if(expired) daftarObat[index].expired = expired;
        } else {
            daftarObat.push({ 
                id: Date.now(), 
                nama: nama, 
                jumlah: jumlah, 
                kategori: kategori, 
                expired: expired 
            });
        }
        
        saveDatabase(daftarObat);
        toggleModal();
        
        // Reset form
        document.getElementById('namaObat').value = '';
        document.getElementById('jumlahObat').value = '';
        if(document.getElementById('tglExpired')) document.getElementById('tglExpired').value = '';
        
        renderTable();
        if(typeof renderExpiredWarning === "function") renderExpiredWarning();
    } else {
        alert("Mohon isi data obat dengan benar!");
    }
}

function hapusObat(id) {
    if (confirm("Hapus obat ini dari sistem?")) {
        let daftarObat = getDatabase();
        daftarObat = daftarObat.filter(o => o.id !== id);
        saveDatabase(daftarObat);
        renderTable();
        if(typeof renderExpiredWarning === "function") renderExpiredWarning();
    }
}

// ==========================================
// 4. LOGIKA HALAMAN LAPORAN
// ==========================================

function catatPembelian() {
    const nama = document.getElementById('namaBarang').value;
    const qty = parseInt(document.getElementById('qtyBeli').value);
    const supplier = document.getElementById('supplier').value;
    const hargaTotal = document.getElementById('totalHarga').value;

    if (nama.trim() !== "" && qty > 0 && supplier.trim() !== "") {
        let daftarObat = getDatabase();
        const index = daftarObat.findIndex(o => o.nama.toLowerCase() === nama.toLowerCase());

        if (index !== -1) {
            daftarObat[index].jumlah += qty;
        } else {
            daftarObat.push({ id: Date.now(), nama: nama, jumlah: qty, expired: '', kategori: 'Obat Bebas' });
        }
        saveDatabase(daftarObat);

        const histori = JSON.parse(localStorage.getItem('historiLaporan')) || [];
        histori.push({
            idHistori: Date.now(),
            tanggal: new Date().toLocaleDateString('id-ID'),
            supplier: supplier,
            item: nama,
            qty: qty,
            total: "Rp " + (parseInt(hargaTotal) || 0).toLocaleString('id-ID')
        });
        localStorage.setItem('historiLaporan', JSON.stringify(histori));

        alert("Pembelian Berhasil! Stok " + nama + " otomatis diperbarui.");
        location.reload(); 
    } else {
        alert("Harap isi Nama Barang, Jumlah, dan Supplier!");
    }
}

function renderLaporan() {
    const tableBody = document.getElementById('laporanTableBody');
    if (!tableBody) return;

    const histori = JSON.parse(localStorage.getItem('historiLaporan')) || [];
    tableBody.innerHTML = '';

    if (histori.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" class="p-4 text-center text-gray-400">Belum ada riwayat pembelian.</td></tr>`;
        return;
    }

    histori.reverse().forEach((item) => {
        tableBody.innerHTML += `
            <tr class="border-b hover:bg-gray-50 transition">
                <td class="p-3">${item.tanggal}</td>
                <td class="p-3 font-semibold supplier text-gray-700">${item.supplier}</td>
                <td class="p-3">${item.item}</td>
                <td class="p-3">${item.qty}</td>
                <td class="p-3 font-bold text-green-600">${item.total}</td>
            </tr>`;
    });
}

// ==========================================
// 5. QUICK SEARCH, EXPIRED, & AUTO ALERT (LOBBY)
// ==========================================

function quickSearchObat() {
    const input = document.getElementById('globalSearchInput').value.toLowerCase();
    const daftarObat = getDatabase();
    const resultContainer = document.getElementById('searchResultWrapper');

    if (!resultContainer) return;
    if (input.length < 2) {
        resultContainer.classList.add('hidden');
        return;
    }

    const hasil = daftarObat.filter(o => o.nama.toLowerCase().includes(input));
    
    if (hasil.length > 0) {
        resultContainer.classList.remove('hidden');
        resultContainer.innerHTML = hasil.map(o => `
            <div class="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 flex justify-between items-center" onclick="lihatDetailObat('${o.nama}')">
                <span class="font-medium text-gray-700">${o.nama}</span>
                <span class="text-xs font-bold ${o.jumlah <= 30 ? 'text-red-500' : 'text-blue-500'}">Stok: ${o.jumlah}</span>
            </div>
        `).join('');
    } else {
        resultContainer.classList.remove('hidden');
        resultContainer.innerHTML = `<div class="p-3 text-gray-400 text-sm">Obat tidak ditemukan...</div>`;
    }
}

function renderExpiredWarning() {
    const expiredContainer = document.getElementById('expiredWarningList');
    if (!expiredContainer) return;

    const daftarObat = getDatabase();
    const hariIni = new Date();
    
    const hampirExpired = daftarObat.filter(o => {
        if (!o.expired) return false;
        const tglExp = new Date(o.expired);
        const selisihHari = Math.ceil((tglExp - hariIni) / (1000 * 60 * 60 * 24));
        return selisihHari <= 30; 
    }).sort((a, b) => new Date(a.expired) - new Date(b.expired))
      .slice(0, 5);

    if (hampirExpired.length === 0) {
        expiredContainer.innerHTML = `<div class="text-center py-6 text-gray-400 text-xs font-bold uppercase">Semua Obat Aman</div>`;
        return;
    }

    expiredContainer.innerHTML = hampirExpired.map(o => {
        const tglExp = new Date(o.expired);
        const selisihHari = Math.ceil((tglExp - hariIni) / (1000 * 60 * 60 * 24));
        const warnaIndikator = selisihHari <= 30 ? 'bg-red-50 border-red-100 text-red-600' : 'bg-orange-50 border-orange-100 text-orange-600';
        return `
            <div class="flex items-center gap-4 p-4 ${warnaIndikator} rounded-2xl border transition-all hover:scale-[1.02]">
                <div class="flex-1">
                    <h4 class="text-sm font-black uppercase tracking-tight">${o.nama}</h4>
                    <p class="text-[10px] font-bold opacity-80 italic">Kadaluwarsa: ${o.expired}</p>
                </div>
                <button onclick="lihatDetailObat('${o.nama}')" class="bg-white px-3 py-1.5 rounded-xl shadow-sm text-[10px] font-black transition">CEK</button>
            </div>`;
    }).join('');
}

function checkExpiredAlert() {
    const daftarObat = getDatabase();
    const hariIni = new Date();
    
    const sangatKritis = daftarObat.filter(o => {
        if (!o.expired) return false;
        const tglExp = new Date(o.expired);
        const selisihHari = Math.ceil((tglExp - hariIni) / (1000 * 60 * 60 * 24));
        return selisihHari <= 30;
    });

    if (sangatKritis.length > 0) {
        const modalHtml = `
            <div id="autoAlertModal" class="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div class="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-300">
                    <div class="bg-red-500 p-6 text-center text-white">
                        <i class="fas fa-exclamation-triangle text-4xl mb-3 animate-bounce"></i>
                        <h3 class="text-xl font-black uppercase tracking-tighter">Perhatian Medis!</h3>
                        <p class="text-xs opacity-90">Ditemukan ${sangatKritis.length} obat kadaluarsa/kritis.</p>
                    </div>
                    <div class="p-6 max-h-60 overflow-y-auto">
                        ${sangatKritis.map(o => `
                            <div class="flex justify-between items-center border-b border-gray-100 py-3">
                                <span class="font-bold text-gray-700 text-sm uppercase">${o.nama}</span>
                                <span class="text-[10px] font-black text-red-600">SEGERA CEK!</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="p-4 bg-gray-50 flex gap-3">
                        <button onclick="document.getElementById('autoAlertModal').remove()" class="flex-1 py-3 bg-gray-200 text-gray-700 rounded-xl font-bold text-xs hover:bg-gray-300 transition">NANTI SAJA</button>
                        <button onclick="window.location.href='stok obat.html'; document.getElementById('autoAlertModal').remove()" class="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold text-xs hover:bg-red-700 shadow-lg transition active:scale-95">UPDATE STOK</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }
}

// ==========================================
// 6. FITUR CETAK LAPORAN
// ==========================================

function cetakLaporanStok() {
    const daftarObat = getDatabase();
    const hariIni = new Date().toLocaleDateString('id-ID');
    const user = localStorage.getItem('currentUser') || 'Admin';

    let printWindow = window.open('', '_blank');
    let htmlContent = `
        <html>
        <head>
            <title>Laporan Stok Obat - Pharma Stock</title>
            <style>
                body { font-family: sans-serif; padding: 40px; color: #333; }
                .header { text-align: center; border-bottom: 3px solid #3b82f6; padding-bottom: 20px; margin-bottom: 30px; }
                h1 { color: #3b82f6; margin: 0; }
                table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                th { background-color: #f3f4f6; font-size: 11px; text-transform: uppercase; font-weight: bold; }
                .kritis { color: #dc2626; font-weight: bold; }
                .footer { margin-top: 50px; font-size: 11px; display: flex; justify-content: space-between; }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>PHARMA STOCK SYSTEM</h1>
                <p>Laporan Inventaris Lengkap</p>
                <small>Tanggal: ${hariIni} | Admin: ${user}</small>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Nama Obat</th>
                        <th>Kategori</th>
                        <th>Stok</th>
                        <th>Expired</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${daftarObat.map(o => `
                        <tr>
                            <td>${o.nama}</td>
                            <td>${o.kategori || '-'}</td>
                            <td class="${o.jumlah <= 30 ? 'kritis' : ''}">${o.jumlah}</td>
                            <td>${o.expired || '-'}</td>
                            <td>${o.jumlah <= 30 ? 'KRITIS' : 'AMAN'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </body>
        </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
}

// ==========================================
// 7. EKSEKUSI SAAT HALAMAN DIBUKA
// ==========================================
window.onload = function() {
    checkLogin();
    displayAccountInfo(); 
    renderTable();        
    renderLaporan();      
    renderExpiredWarning();
    
    // Jalankan Pop-up otomatis di halaman dashboard
    const path = window.location.pathname;
    const currentPage = path.split("/").pop();
    if (currentPage === 'lobby.html' || currentPage === 'dashboard.html' || currentPage === '') {
        checkExpiredAlert();
    }
};