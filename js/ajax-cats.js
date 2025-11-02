// AJAX + jQuery implementáció JSON betöltéshez és animációkhoz
$(document).ready(function() {
    let catsData = null;
    let filteredCats = null;
    
    // Cicák betöltése AJAX-szal
    function loadCats() {
        $('#loading-spinner').show();
        $('#error-message').hide();
        $('#cats-container').empty();
        
        $.ajax({
            url: 'data/cats.json',
            method: 'GET',
            dataType: 'json',
            timeout: 10000,
            success: function(data) {
                catsData = data;
                filteredCats = data.cicak;
                
                // Statisztikák frissítése a főoldalon
                updateStats(data);
                
                // Cicák megjelenítése
                displayCats(filteredCats);
                
                $('#loading-spinner').hide();
                
                console.log('Cicák sikeresen betöltve:', data);
            },
            error: function(xhr, status, error) {
                console.error('Hiba a cicák betöltése során:', error);
                $('#loading-spinner').hide();
                $('#error-message').show();
                
                // Hibaüzenet magyarul
                $('#error-message h3').text('Hiba történt a cicák betöltése során');
                $('#error-message p').text('Kérjük, próbálja újra később vagy lépjen kapcsolatba velünk.');
            }
        });
    }
    
    // Cicák megjelenítése animációval
    function displayCats(cats) {
        const container = $('#cats-container');
        container.empty();
        
        if (cats.length === 0) {
            container.html(`
                <div class="card" style="text-align: center; grid-column: 1 / -1;">
                    <h3>Nincs találat</h3>
                    <p>A megadott szűrési feltételeknek nem felel meg egyetlen cica sem.</p>
                    <button id="clear-filters-btn" class="btn btn-primary">Szűrők törlése</button>
                </div>
            `);
            return;
        }
        
        cats.forEach(function(cat, index) {
            const catCard = createCatCard(cat);
            container.append(catCard);
            
            // Animáció késleltetése
            setTimeout(function() {
                catCard.addClass('visible');
            }, index * 150);
        });
        
        // Scroll animáció hozzáadása
        addScrollAnimation();
    }
    
    // Egyedi cica kártya létrehozása
    function createCatCard(cat) {
        const personalityTags = [];
        if (cat.szemelyiseg.jatekos) personalityTags.push('Játékos');
        if (cat.szemelyiseg.baratsagos) personalityTags.push('Barátságos');
        if (cat.szemelyiseg.nyugodt) personalityTags.push('Nyugodt');
        if (cat.szemelyiseg.energikus) personalityTags.push('Energikus');
        
        const adoptableBadge = cat.orokbefogadhato 
            ? '<span class="adoptable-badge">Örökbefogadható</span>'
            : '<span class="not-adoptable-badge">Már örökbefogadva</span>';
        
        const catCard = $(`
            <div class="cat-card">
                <div class="cat-image">
                    ${getCatEmoji(cat.nev)}
                </div>
                <div class="cat-info">
                    <div class="cat-name">${cat.nev}</div>
                    <div class="cat-details">
                        <p><strong>Kor:</strong> ${cat.kor} év</p>
                        <p><strong>Nem:</strong> ${cat.nem}</p>
                        <p><strong>Leírás:</strong> ${cat.leiras}</p>
                    </div>
                    <div class="personality-tags">
                        ${personalityTags.map(tag => `<span class="personality-tag">${tag}</span>`).join('')}
                    </div>
                    ${adoptableBadge}
                </div>
            </div>
        `);
        
        return catCard;
    }
    
    // Cica emoji generálása név alapján
    function getCatEmoji(name) {
        const emojis = ['🐱', '😸', '😺', '😻', '🙀', '😿'];
        const hash = name.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        return emojis[Math.abs(hash) % emojis.length];
    }
    
    // Szűrési logika
    function filterCats() {
        if (!catsData) return;
        
        const ageFilter = $('#age-filter').val();
        const genderFilter = $('#gender-filter').val();
        const personalityFilter = $('#personality-filter').val();
        
        filteredCats = catsData.cicak.filter(function(cat) {
            // Kor szűrés
            if (ageFilter) {
                const age = cat.kor;
                switch(ageFilter) {
                    case '0-1':
                        if (age < 0 || age > 1) return false;
                        break;
                    case '1-3':
                        if (age < 1 || age > 3) return false;
                        break;
                    case '3-5':
                        if (age < 3 || age > 5) return false;
                        break;
                    case '5+':
                        if (age < 5) return false;
                        break;
                }
            }
            
            // Nem szűrés
            if (genderFilter && cat.nem !== genderFilter) {
                return false;
            }
            
            // Személyiség szűrés
            if (personalityFilter && !cat.szemelyiseg[personalityFilter]) {
                return false;
            }
            
            return true;
        });
        
        displayCats(filteredCats);
    }
    
    // Statisztikák frissítése a főoldalon
    function updateStats(data) {
        $('#total-cats').text(data.menhely_info.osszes_cica);
        $('#available-cats').text(data.menhely_info.orokbefogadhato_cica);
        
        // Animáció a számokra
        animateNumbers();
    }
    
    // Számok animálása
    function animateNumbers() {
        $('.stat-number').each(function() {
            const $this = $(this);
            const countTo = parseInt($this.text());
            
            $({ countNum: 0 }).animate({
                countNum: countTo
            }, {
                duration: 2000,
                easing: 'swing',
                step: function() {
                    $this.text(Math.floor(this.countNum));
                },
                complete: function() {
                    $this.text(countTo);
                }
            });
        });
    }
    
    // Scroll animáció hozzáadása
    function addScrollAnimation() {
        // Intersection Observer használata modern böngészőkben
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateY(0)';
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            });
            
            $('.cat-card').each(function() {
                observer.observe(this);
            });
        }
    }
    
    // Eseménykezelők
    $('#filter-btn').on('click', function() {
        filterCats();
    });
    
    $('#clear-filters-btn').on('click', function() {
        $('#age-filter, #gender-filter, #personality-filter').val('');
        if (catsData) {
            filteredCats = catsData.cicak;
            displayCats(filteredCats);
        }
    });
    
    $('#retry-btn').on('click', function() {
        loadCats();
    });
    
    // Enter billentyű a szűrő mezőkben
    $('.filters-container input, .filters-container select').on('keypress', function(e) {
        if (e.which === 13) { // Enter
            filterCats();
        }
    });
    
    // Automatikus szűrés változáskor
    $('#age-filter, #gender-filter, #personality-filter').on('change', function() {
        filterCats();
    });
    
    // jQuery elemek kiválasztása demonstráció
    function demonstrateJQuerySelectors() {
        console.log('jQuery elemek kiválasztása:');
        console.log('HTML tag alapján:', $('h1'));
        console.log('Osztály alapján:', $('.cat-card'));
        console.log('ID alapján:', $('#cats-container'));
        console.log('Komplex szelektor:', $('.cat-card .cat-name'));
    }
    
    // Új HTML elem létrehozása
    function createNewElement() {
        const newElement = $('<div class="cat-card">')
            .html(`
                <div class="cat-image">🐾</div>
                <div class="cat-info">
                    <div class="cat-name">Új Cica</div>
                    <div class="cat-details">
                        <p><strong>Kor:</strong> ? év</p>
                        <p><strong>Nem:</strong> ?</p>
                        <p><strong>Leírás:</strong> Ez egy dinamikusan létrehozott elem.</p>
                    </div>
                </div>
            `);
        
        $('#cats-container').prepend(newElement);
        
        // Animáció az új elemre
        setTimeout(function() {
            newElement.addClass('visible');
        }, 100);
    }
    
    // Meglévő elem módosítása
    function modifyExistingElement() {
        $('.cat-card').first().find('.cat-name').text('Módosított Cica');
        $('.cat-card').first().addClass('modified');
    }
    
    // Kezdeti betöltés
    loadCats();
    
    // Demonstrációs függvények (fejlesztéshez)
    console.log('AJAX + jQuery inicializálva');
    demonstrateJQuerySelectors();
    
    // Globális függvények a konzolból való teszteléshez
    window.testFunctions = {
        loadCats: loadCats,
        filterCats: filterCats,
        createNewElement: createNewElement,
        modifyExistingElement: modifyExistingElement,
        demonstrateJQuerySelectors: demonstrateJQuerySelectors
    };
});
