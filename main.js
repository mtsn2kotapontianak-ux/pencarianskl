document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const suggestionsBox = document.getElementById('suggestions');
    const resultContainer = document.getElementById('resultContainer');
    const resultName = document.getElementById('resultName');
    const pdfFrame = document.getElementById('pdfFrame');
    const downloadBtn = document.getElementById('downloadBtn');
    const fallbackDownloadBtn = document.getElementById('fallbackDownloadBtn');
    const mobileFallback = document.getElementById('mobileFallback');

    let pdfData = [];

    // Fungsi untuk mendeteksi perangkat mobile
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    // Fetch data JSON
    fetch('/data.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('Gagal memuat data PDF');
            }
            return response.json();
        })
        .then(data => {
            pdfData = data;
            console.log(`Berhasil memuat ${pdfData.length} data PDF.`);
        })
        .catch(error => {
            console.error('Error fetching data:', error);
            // Tangani error, misal saat development belum ada file
            if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
                console.warn('Jalankan "npm run build" sekali untuk meng-generate data.json (jika diperlukan), atau pastikan file ada di folder public/skl.');
            }
        });

    // Event listener untuk input pencarian
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        
        // Minimal 3 karakter
        if (query.length >= 3) {
            const filteredData = pdfData.filter(item => 
                item.name.toLowerCase().includes(query)
            );
            showSuggestions(filteredData, query);
        } else {
            hideSuggestions();
        }
    });

    // Menyembunyikan suggestion saat klik di luar area
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
            hideSuggestions();
        }
    });

    function showSuggestions(data, query) {
        suggestionsBox.innerHTML = '';
        
        if (data.length === 0) {
            const div = document.createElement('div');
            div.className = 'suggestion-item';
            div.style.color = '#6b7280';
            div.textContent = 'Tidak ditemukan hasil yang cocok.';
            suggestionsBox.appendChild(div);
        } else {
            data.forEach(item => {
                const div = document.createElement('div');
                div.className = 'suggestion-item';
                
                // Highlight text yang dicari
                const regex = new RegExp(`(${query})`, 'gi');
                const highlightedName = item.name.replace(regex, '<strong>$1</strong>');
                
                div.innerHTML = highlightedName;
                
                div.addEventListener('click', () => {
                    selectPdf(item);
                });
                
                suggestionsBox.appendChild(div);
            });
        }
        
        suggestionsBox.classList.remove('hidden');
    }

    function hideSuggestions() {
        suggestionsBox.classList.add('hidden');
    }

    function selectPdf(item) {
        // Set input value
        searchInput.value = item.name;
        hideSuggestions();

        // Update result section
        const fileNameText = document.getElementById('fileNameText') || document.getElementById('resultName');
        fileNameText.textContent = item.name;
        
        const pdfUrl = `/skl/${encodeURIComponent(item.filename)}`;
        
        // Update download links
        downloadBtn.href = pdfUrl;
        fallbackDownloadBtn.href = pdfUrl;
        
        // Update iframe
        if (isMobile) {
            // Sembunyikan iframe dan tampilkan fallback di mobile
            pdfFrame.style.display = 'none';
            mobileFallback.classList.remove('hidden');
        } else {
            pdfFrame.src = pdfUrl;
            pdfFrame.style.display = 'block';
            mobileFallback.classList.add('hidden');
        }

        // Tampilkan result container
        resultContainer.classList.remove('hidden');
    }
});
