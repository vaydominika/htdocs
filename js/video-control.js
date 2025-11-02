// Videó vezérlés JavaScript
$(document).ready(function() {
    const video = $('#shelter-video')[0];
    const playBtn = $('#play-btn');
    const pauseBtn = $('#pause-btn');
    const stopBtn = $('#stop-btn');
    const volumeSlider = $('#volume-slider');
    const volumeDisplay = $('#volume-display');
    
    // Videó állapot változások kezelése
    function updateButtonStates() {
        if (video.paused) {
            playBtn.text('▶ Lejátszás');
            pauseBtn.prop('disabled', true);
        } else {
            playBtn.text('⏸ Szünet');
            pauseBtn.prop('disabled', false);
        }
        
        stopBtn.prop('disabled', video.paused && video.currentTime === 0);
    }
    
    // Lejátszás gomb
    playBtn.on('click', function() {
        if (video.paused) {
            video.play().then(function() {
                console.log('Videó lejátszás elindítva');
                updateButtonStates();
                
                // Lejátszás animáció
                playBtn.css({
                    transform: 'scale(1.1)',
                    backgroundColor: 'var(--success-color)'
                }).animate({
                    transform: 'scale(1)'
                }, 200);
            }).catch(function(error) {
                console.error('Hiba a videó lejátszása során:', error);
                alert('Hiba történt a videó lejátszása során. Ellenőrizze, hogy a videó fájl elérhető-e.');
            });
        } else {
            video.pause();
            console.log('Videó szüneteltetve');
            updateButtonStates();
        }
    });
    
    // Szünet gomb
    pauseBtn.on('click', function() {
        if (!video.paused) {
            video.pause();
            console.log('Videó szüneteltetve');
            updateButtonStates();
            
            // Szünet animáció
            pauseBtn.css({
                transform: 'scale(1.1)',
                backgroundColor: 'var(--highlight-color)'
            }).animate({
                transform: 'scale(1)'
            }, 200);
        }
    });
    
    // Leállítás gomb
    stopBtn.on('click', function() {
        video.pause();
        video.currentTime = 0;
        console.log('Videó leállítva');
        updateButtonStates();
        
        // Leállítás animáció
        stopBtn.css({
            transform: 'scale(1.1)',
            backgroundColor: 'var(--error-color)'
        }).animate({
            transform: 'scale(1)'
        }, 200);
    });
    
    // Hangerő szabályozás
    volumeSlider.on('input', function() {
        const volume = parseFloat($(this).val());
        video.volume = volume;
        volumeDisplay.text(Math.round(volume * 100) + '%');
        
        // Hangerő vizuális visszajelzés
        if (volume === 0) {
            volumeDisplay.text('Némítva');
            volumeDisplay.css('color', 'var(--error-color)');
        } else if (volume < 0.3) {
            volumeDisplay.css('color', 'var(--highlight-color)');
        } else {
            volumeDisplay.css('color', 'var(--text-color)');
        }
        
        console.log('Hangerő beállítva:', volume);
    });
    
    // Videó események kezelése
    video.addEventListener('loadstart', function() {
        console.log('Videó betöltés kezdődött');
        $('#loading-spinner').show();
    });
    
    video.addEventListener('loadeddata', function() {
        console.log('Videó adatok betöltve');
        $('#loading-spinner').hide();
        updateButtonStates();
        
        // Kezdeti hangerő beállítása
        video.volume = 0.7;
        volumeSlider.val(0.7);
        volumeDisplay.text('70%');
    });
    
    video.addEventListener('play', function() {
        console.log('Videó lejátszás elindult');
        updateButtonStates();
        
        // Lejátszás indikátor
        $('.video-container').css('border-left', '4px solid var(--success-color)');
    });
    
    video.addEventListener('pause', function() {
        console.log('Videó szüneteltetve');
        updateButtonStates();
        
        // Szünet indikátor
        $('.video-container').css('border-left', '4px solid var(--highlight-color)');
    });
    
    video.addEventListener('ended', function() {
        console.log('Videó lejátszás befejezve');
        updateButtonStates();
        
        // Befejezés indikátor
        $('.video-container').css('border-left', '4px solid var(--accent-color)');
        
        // Automatikus újraindítás opció
        if (confirm('A videó lejátszása befejeződött. Szeretné újraindítani?')) {
            video.currentTime = 0;
            video.play();
        }
    });
    
    video.addEventListener('error', function(e) {
        console.error('Videó hiba:', e);
        $('#loading-spinner').hide();
        
        // Hibaüzenet megjelenítése
        const errorMessage = $(`
            <div class="error-message" style="margin-top: 20px;">
                <h4>Videó betöltési hiba</h4>
                <p>A videó fájl nem található vagy nem támogatott formátumú.</p>
                <p><strong>Hiba:</strong> ${video.error ? video.error.message : 'Ismeretlen hiba'}</p>
                <button id="retry-video-btn" class="btn btn-primary">Újrapróbálás</button>
            </div>
        `);
        
        $('.video-container').append(errorMessage);
        
        // Újrapróbálás gomb
        $('#retry-video-btn').on('click', function() {
            errorMessage.remove();
            video.load();
        });
    });
    
    // Videó időzítés megjelenítése
    function updateTimeDisplay() {
        const currentTime = formatTime(video.currentTime);
        const duration = formatTime(video.duration);
        
        // Időzítés megjelenítése (ha van ilyen elem)
        if ($('#video-time').length) {
            $('#video-time').text(`${currentTime} / ${duration}`);
        }
    }
    
    // Idő formázása
    function formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    // Időzítés frissítése
    video.addEventListener('timeupdate', updateTimeDisplay);
    
    // Teljes képernyős mód kezelése
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            video.requestFullscreen().then(function() {
                console.log('Teljes képernyős mód bekapcsolva');
            }).catch(function(error) {
                console.error('Teljes képernyős mód hiba:', error);
            });
        } else {
            document.exitFullscreen().then(function() {
                console.log('Teljes képernyős mód kikapcsolva');
            });
        }
    }
    
    // Teljes képernyős gomb hozzáadása (ha nincs)
    if (!$('#fullscreen-btn').length) {
        const fullscreenBtn = $(`
            <button id="fullscreen-btn" class="btn" style="margin-left: 10px;">
                ⛶ Teljes képernyő
            </button>
        `);
        
        $('.video-controls').append(fullscreenBtn);
        
        fullscreenBtn.on('click', toggleFullscreen);
    }
    
    // Billentyűzet vezérlés
    $(document).on('keydown', function(e) {
        // Csak akkor, ha a videó konténer fókuszban van
        if (!$('.video-container').is(':focus') && !$(e.target).is('input, textarea')) {
            switch(e.keyCode) {
                case 32: // Space
                    e.preventDefault();
                    if (video.paused) {
                        video.play();
                    } else {
                        video.pause();
                    }
                    break;
                case 27: // Escape
                    if (document.fullscreenElement) {
                        document.exitFullscreen();
                    }
                    break;
                case 37: // Bal nyíl (5 másodperccel vissza)
                    video.currentTime = Math.max(0, video.currentTime - 5);
                    break;
                case 39: // Jobb nyíl (5 másodperccel előre)
                    video.currentTime = Math.min(video.duration, video.currentTime + 5);
                    break;
                case 38: // Fel nyíl (hangerő növelése)
                    video.volume = Math.min(1, video.volume + 0.1);
                    volumeSlider.val(video.volume);
                    volumeDisplay.text(Math.round(video.volume * 100) + '%');
                    break;
                case 40: // Le nyíl (hangerő csökkentése)
                    video.volume = Math.max(0, video.volume - 0.1);
                    volumeSlider.val(video.volume);
                    volumeDisplay.text(Math.round(video.volume * 100) + '%');
                    break;
            }
        }
    });
    
    // Videó konténer fókusz kezelése
    $('.video-container').on('click', function() {
        $(this).focus();
    });
    
    // Kezdeti állapot beállítása
    updateButtonStates();
    
    // Console log a fejlesztéshez
    console.log('Videó vezérlés inicializálva');
    console.log('Videó elem:', video);
    console.log('Videó források:', video.querySelectorAll('source'));
    
    // Globális függvények a konzolból való teszteléshez
    window.videoControls = {
        play: function() { video.play(); },
        pause: function() { video.pause(); },
        stop: function() { video.pause(); video.currentTime = 0; },
        setVolume: function(vol) { video.volume = vol; volumeSlider.val(vol); },
        toggleFullscreen: toggleFullscreen,
        getCurrentTime: function() { return video.currentTime; },
        getDuration: function() { return video.duration; }
    };
});
